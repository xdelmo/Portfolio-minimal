---
title: The flaky test was right
description: A Firefox test kept failing now and then. The cause was a button that appeared for one frame and stole a click. Two other flaky tests had only themselves to blame.
date: 2026-12-19
updated: 2026-12-25
---
The footer of this site has a “Press start” button that opens a small player card. In November its test failed in CI on Firefox, on a 360px phone screen: Playwright reported a successful click, and the card never opened.

The same test passed 5 times out of 5 on Firefox on my Mac, and 6 out of 6 in the Linux image CI uses. The issue called it load-dependent and listed two suspects: a click listener attached too late, and a slow lazy import. Both were wrong.

Two days later the test failed again and blocked a release. The same commit had just passed in another run.

## The click that landed on nothing

The click did happen. Its target was `app-root`, the element that wraps the whole page, and not the button.

That is how a click works. When the press and the release land on different elements, the browser fires `click` on [the most specific ancestor that contains both](https://developer.mozilla.org/en-US/docs/Web/API/Element/click_event). So the question changed from “why is the button broken?” to “what else was under the pointer?”. The targets of `pointerdown` and `pointerup` answer it: the press hit “Press start”, the release hit “Back to top”.

## One frame too long

On phones, the “Back to top” button floats in the corner and hides while the footer is on screen, because it would cover the footer’s links. An `IntersectionObserver` told it when the footer was visible. In simplified form:

```ts
let footerSeen = false;

const update = () => {
  shown.set(!footerSeen && scrollY > innerHeight * 1.5);
};

new IntersectionObserver(([entry]) => {
  footerSeen = entry.isIntersecting;
  update();
}).observe(footer);

addEventListener('scroll', update);
```

The observer reports [asynchronously](https://w3c.github.io/IntersectionObserver/). Playwright jumped straight to the footer, the scroll handler ran first, and `footerSeen` was still `false`. The button showed for a frame, right over “Press start”, between the press and the release.

Playwright does check that an element [receives pointer events](https://playwright.dev/docs/actionability#receives-events) before it clicks. The check passed. The page changed after it.

The fix measures the footer on every scroll (simplified):

```ts
const update = () => {
  const footerSeen = footer.getBoundingClientRect().top < innerHeight;
  shown.set(!footerSeen && scrollY > innerHeight * 1.5);
};
```

The observer is still there, but it only triggers an update. A new test jumped to the footer and failed if the button appeared at all during the next second. The button has since changed: it shows only while scrolling up. So the test now starts at the footer and scrolls up a little.

The bug was never about the test. Anyone who jumped to the footer with a fast flick could see the same flash, and a tap at the wrong moment would have done nothing. I never established why only Firefox caught it.

## Two tests that were wrong

Other intermittent failures on this site had the opposite cause.

**Comparing pixels.** A test paused the pixel cloud on the home page, resumed it, and expected the canvas to look different within 5 seconds. On WebKit it failed 3 times in 30. The animation was running, but WebKit in the CI image drew the page at about 4 frames a second, and the picture sometimes had not changed in time. The test now counts how many times the canvas is drawn. The count answers the real question, whether the loop is running, at any frame rate.

**Polling for something brief.** The moai, the site’s mascot, hops when clicked, and an attribute marks the hop for 300 milliseconds. On a slow WebKit runner the test looked before and after, and missed it. Now a `MutationObserver` starts before the click and records the hop.

In both cases the site did what it should. The tests depended on how fast the machine was.

## How I tell them apart

Playwright calls a test [flaky](https://playwright.dev/docs/test-retries#retries) when it fails and then passes on retry. That describes the result and says nothing about the cause. Three questions help more:

1. **What did the page do?** Look at the event targets, the frames drawn and the attributes that changed, before touching a timeout.
2. **Could a person trigger it?** A jump to the footer, yes. Reading an attribute within 300 milliseconds, no.
3. **What does the test really ask?** If the answer depends on the frame rate, the test asks the wrong thing.

In December I moved the known flaky tests into a separate job that does not block a merge, so they stop holding up unrelated work. It is useful, and it has a price: “Press start” would have qualified. In that job its failure would have blocked nothing, and the button could still be stealing clicks.
