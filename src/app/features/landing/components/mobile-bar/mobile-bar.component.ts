import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MOBILE_BAR_CONTENT, WHATSAPP } from '../../landing.content';
import { MENSAJE_GENERAL, buildWhatsappUrl } from '../../utils/whatsapp';

@Component({
  selector: 'app-landing-mobile-bar',
  standalone: true,
  templateUrl: './mobile-bar.component.html',
  styleUrl: './mobile-bar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LandingMobileBarComponent {
  readonly hidden = input<boolean>(false);

  readonly content = MOBILE_BAR_CONTENT;
  readonly whatsappUrl = buildWhatsappUrl(WHATSAPP, MENSAJE_GENERAL);
}
