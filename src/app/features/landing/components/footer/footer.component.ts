import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import {
  faFacebookF,
  faInstagram,
  faYoutube,
} from '@fortawesome/free-brands-svg-icons';
import {
  FOOTER_CONTENT,
  LOGO_ASSET,
  LegalDocType,
  REDES_SOCIALES,
  TELEFONOS,
} from '../../landing.content';
import { LegalDialogComponent } from '../legal-dialog/legal-dialog.component';

@Component({
  selector: 'app-landing-footer',
  standalone: true,
  imports: [FontAwesomeModule, LegalDialogComponent],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LandingFooterComponent {
  private readonly iconLibrary = inject(FaIconLibrary);

  readonly content = FOOTER_CONTENT;
  readonly logoSrc = LOGO_ASSET;
  readonly telefonos = TELEFONOS;
  readonly redes = REDES_SOCIALES;
  readonly currentYear = new Date().getFullYear();

  readonly activeLegalDoc = signal<LegalDocType | null>(null);

  constructor() {
    this.iconLibrary.addIcons(faFacebookF, faInstagram, faYoutube);
  }

  openLegal(docType: LegalDocType): void {
    this.activeLegalDoc.set(docType);
  }

  closeLegal(): void {
    this.activeLegalDoc.set(null);
  }
}
