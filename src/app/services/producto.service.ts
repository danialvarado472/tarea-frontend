import { inject, Injectable, signal } from '@angular/core';
import { IProducto, IResponse, ISearch } from '../interfaces';
import { BaseService } from './base-service';
import { AlertService } from './alert.service';

type RespProductos = IResponse<IProducto[]> | IProducto[]; // acepta ambos contratos

@Injectable({
  providedIn: 'root'
})
export class ProductoService extends BaseService<IProducto> {
  protected override source: string = 'api/productos';

  private productoSignal = signal<IProducto[]>([]);
  get productos$() { return this.productoSignal; }

  public search: ISearch = { page: 1, size: 10 };
  public totalItems: number[] = [];
  private alertService: AlertService = inject(AlertService);

  private getMsg<T>(res: IResponse<T> | T, fallback: string) {
    return (res as IResponse<T>)?.message ?? fallback;
  }

  // Normaliza meta según distintos contratos
  private buildPages(meta?: any) {
    const totalPages =
      meta?.totalPages ??
      meta?.pages ??
      (meta?.total && this.search.size ? Math.ceil(meta.total / this.search.size) : 1) ??
      1;

    this.totalItems = Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  getAll(): void {
    this.findAllWithParams({ page: this.search.page, size: this.search.size })
      .subscribe({
        next: (response: RespProductos) => {
          // Si el back devuelve un array plano
          if (Array.isArray(response)) {
            this.productoSignal.set(response ?? []);
            // Si no hay meta, arma el paginador con el total del array
            const pages = Math.max(1, Math.ceil((response?.length ?? 0) / (this.search.size || 10)));
            this.totalItems = Array.from({ length: pages }, (_, i) => i + 1);
            return;
          }

          // Si el back devuelve IResponse<{ data, meta }>
          this.search = { ...this.search, ...(response.meta ?? {}) };
          this.buildPages(response.meta);
          this.productoSignal.set(response.data ?? []);
        },
        error: (err) => {
          console.error('Error cargando productos', err);
          this.alertService.displayAlert('error', 'No se pudieron cargar los productos.', 'center', 'top', ['error-snackbar']);
        }
      });
  }

  save(item: IProducto): void {
    this.add(item).subscribe({
      next: (res: IResponse<IProducto> | IProducto) => {
        const msg = this.getMsg(res, 'Producto creado correctamente.');
        this.alertService.displayAlert('success', msg, 'center', 'top', ['success-snackbar']);
        this.search = { ...this.search, page: 1 }; // ver el nuevo arriba si ordenas desc
        this.getAll();
      },
      error: (err) => {
        console.error('Error al guardar el producto', err);
        this.alertService.displayAlert('error', 'Error al guardar el producto.', 'center', 'top', ['error-snackbar']);
      }
    });
  }

  update(item: IProducto): void {
    if (!item?.id) return;
    this.edit(item.id, item).subscribe({
      next: (res: IResponse<IProducto> | IProducto) => {
        const msg = this.getMsg(res, 'Producto actualizado correctamente.');
        this.alertService.displayAlert('success', msg, 'center', 'top', ['success-snackbar']);
        this.getAll();
      },
      error: (err) => {
        console.error('Error al actualizar el producto', err);
        this.alertService.displayAlert('error', 'Error al actualizar el producto.', 'center', 'top', ['error-snackbar']);
      }
    });
  }

  delete(idOrProducto: number | IProducto): void {
    const id = typeof idOrProducto === 'number' ? idOrProducto : idOrProducto?.id;
    if (!id) return;

    this.del(id).subscribe({
      next: () => {
        this.alertService.displayAlert('success', 'Producto eliminado correctamente.', 'center', 'top', ['success-snackbar']);
        this.getAll();
      },
      error: (err: any) => {
        console.error('Error al eliminar el producto', err);
        this.alertService.displayAlert('error', 'Error al eliminar el producto.', 'center', 'top', ['error-snackbar']);
      }
    });
  }

  setPage(page: number): void {
    if (!page || page === this.search.page) return;
    this.search = { ...this.search, page };
    this.getAll();
  }

  setSize(size: number): void {
    if (!size || size === this.search.size) return;
    this.search = { ...this.search, size, page: 1 };
    this.getAll();
  }

  refresh(): void { this.getAll(); }
}
