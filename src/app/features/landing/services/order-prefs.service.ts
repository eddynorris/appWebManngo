import { Injectable, signal } from '@angular/core';
import { Ciudad, TipoEntrega } from '../landing.content';

@Injectable({
  providedIn: 'root',
})
export class OrderPrefsService {
  private readonly _ciudad = signal<Ciudad | null>(null);
  private readonly _entrega = signal<TipoEntrega | null>(null);

  readonly ciudad = this._ciudad.asReadonly();
  readonly entrega = this._entrega.asReadonly();

  setCiudad(ciudad: Ciudad | null): void {
    this._ciudad.set(ciudad);
  }

  toggleCiudad(ciudad: Ciudad): void {
    this._ciudad.update((current) => (current === ciudad ? null : ciudad));
  }

  setEntrega(entrega: TipoEntrega | null): void {
    this._entrega.set(entrega);
  }

  toggleEntrega(entrega: TipoEntrega): void {
    this._entrega.update((current) => (current === entrega ? null : entrega));
  }
}
