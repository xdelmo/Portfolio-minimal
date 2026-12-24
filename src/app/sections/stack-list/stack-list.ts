import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { StackGroup } from '../../content/content.model';

@Component({
  selector: 'app-stack-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './stack-list.html',
  styleUrl: './stack-list.scss',
})
export class StackList {
  readonly groups = input.required<readonly StackGroup[]>();

  protected cells(count: number): number[] {
    return Array.from({ length: count }, (_, i) => i);
  }
}
