import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  input,
  output,
  viewChild,
} from '@angular/core';
import { LEGAL_CONTENT, LegalDocType } from '../../landing.content';

@Component({
  selector: 'app-landing-legal-dialog',
  standalone: true,
  templateUrl: './legal-dialog.component.html',
  styleUrl: './legal-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LegalDialogComponent {
  readonly docType = input<LegalDocType | null>(null);
  readonly closed = output<void>();

  readonly dialogEl = viewChild.required<ElementRef<HTMLDialogElement>>('dialogEl');

  readonly doc = computed(() => {
    const type = this.docType();
    return type ? LEGAL_CONTENT[type] : null;
  });

  constructor() {
    effect(() => {
      const type = this.docType();
      const dialog = this.dialogEl().nativeElement;

      if (type !== null && !dialog.open) {
        if (typeof dialog.showModal === 'function') {
          dialog.showModal();
        } else {
          dialog.setAttribute('open', '');
        }
      } else if (type === null && dialog.open) {
        if (typeof dialog.close === 'function') {
          dialog.close();
        } else {
          dialog.removeAttribute('open');
        }
      }
    });
  }

  closeDialog(): void {
    const dialog = this.dialogEl().nativeElement;
    if (dialog.open) {
      if (typeof dialog.close === 'function') {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
        this.closed.emit();
      }
    } else {
      this.closed.emit();
    }
  }

  onNativeClose(): void {
    // Un `close` tardío no debe cerrar un diálogo que ya se reabrió.
    if (this.dialogEl().nativeElement.open) {
      return;
    }
    this.closed.emit();
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === this.dialogEl().nativeElement) {
      this.closeDialog();
    }
  }
}
