import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HEADER_CONTENT, LOGO_ASSET, WHATSAPP } from '../../landing.content';
import { LandingMotionService } from '../../services/landing-motion.service';
import { MENSAJE_GENERAL, buildWhatsappUrl } from '../../utils/whatsapp';

@Component({
  selector: 'app-landing-header',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LandingHeaderComponent {
  private readonly motion = inject(LandingMotionService);

  readonly content = HEADER_CONTENT;
  readonly logoSrc = LOGO_ASSET;
  readonly whatsappUrl = buildWhatsappUrl(WHATSAPP, MENSAJE_GENERAL);

  scrollTo(event: Event, target: string): void {
    event.preventDefault();
    this.motion.scrollTo(target);
  }
}
