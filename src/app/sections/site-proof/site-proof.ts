import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteProof } from '../../content/content.model';

@Component({
  selector: 'app-site-proof',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  templateUrl: './site-proof.html',
  styleUrl: './site-proof.scss',
})
export class SiteProofBlock {
  readonly proof = input.required<SiteProof>();
}
