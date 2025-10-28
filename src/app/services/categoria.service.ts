import { inject, Injectable, signal } from '@angular/core';
import { ICategoria, IResponse, ISearch } from '../interfaces';
import { BaseService } from './base-service';
import { AlertService } from './alert.service';

type RespCategorias = IResponse<ICategoria[]> | ICategoria[]; // acepta ambos contratos

@Injectable({ providedIn: 'root' })
export class CategoriaService extends BaseService<ICategoria> {
  protected override source: string = 'api/categorias';

  private categoriaSignal = signal<ICategoria[]>([]);
  get categorias$() { return this.categoriaSignal; }

  public search: ISearch = { page: 1, size: 10 };
  public totalItems: number[] = [];
  private alertService = inject(AlertService);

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
        next: (response: RespCategorias) => {
          // Si el back devuelve un array plano
          if (Array.isArray(response)) {
            this.categoriaSignal.set(response ?? []);
            // Si no hay meta, arma el paginador con el total del array
            const pages = Math.max(1, Math.ceil((response?.length ?? 0) / (this.search.size || 10)));
            this.totalItems = Array.from({ length: pages }, (_, i) => i + 1);
            return;
          }

          // Si el back devuelve IResponse<{ data, meta }>
          this.search = { ...this.search, ...(response.meta ?? {}) };
          this.buildPages(response.meta);
          this.categoriaSignal.set(response.data ?? []);
        },
        error: (err) => {
          console.error('Error cargando categorías', err);
          this.alertService.displayAlert('error', 'No se pudieron cargar las categorías.', 'center', 'top', ['error-snackbar']);
        }
      });
  }

  save(item: ICategoria): void {
    this.add(item).subscribe({
      next: (res: IResponse<ICategoria> | ICategoria) => {
        const msg = this.getMsg(res, 'Categoría creada correctamente.');
        this.alertService.displayAlert('success', msg, 'center', 'top', ['success-snackbar']);
        this.search = { ...this.search, page: 1 }; // ver la nueva arriba si ordenas desc
        this.getAll();
      },
      error: (err) => {
        console.error('Error al guardar la categoría', err);
        this.alertService.displayAlert('error', 'Error al guardar la categoría.', 'center', 'top', ['error-snackbar']);
      }
    });
  }

  update(item: ICategoria): void {
    if (!item?.id) return;
    this.edit(item.id, item).subscribe({
      next: (res: IResponse<ICategoria> | ICategoria) => {
        const msg = this.getMsg(res, 'Categoría actualizada correctamente.');
        this.alertService.displayAlert('success', msg, 'center', 'top', ['success-snackbar']);
        this.getAll();
      },
      error: (err) => {
        console.error('Error al actualizar la categoría', err);
        this.alertService.displayAlert('error', 'Error al actualizar la categoría.', 'center', 'top', ['error-snackbar']);
      }
    });
  }

  delete(idOrCategoria: number | ICategoria): void {
    const id = typeof idOrCategoria === 'number' ? idOrCategoria : idOrCategoria?.id;
    if (!id) return;

    this.del(id).subscribe({
      next: () => {
        this.alertService.displayAlert('success', 'Categoría eliminada correctamente.', 'center', 'top', ['success-snackbar']);
        this.getAll();
      },
      error: (err: any) => {
        console.error('Error al eliminar la categoría', err);
        this.alertService.displayAlert('error', 'Error al eliminar la categoría.', 'center', 'top', ['error-snackbar']);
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
