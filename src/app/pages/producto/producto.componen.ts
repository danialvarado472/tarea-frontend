import { Component, effect, inject, OnInit } from '@angular/core';
import { PaginationComponent } from '../../components/pagination/pagination.component';
import { ProductoService } from '../../services/producto.service';
import { LoaderComponent } from '../../components/loader/loader.component';
import { ProductoListComponent } from '../../components/producto/producto-list/producto-list.component';
import { ProductoFormComponent } from '../../components/producto/producto-form/producto-form.component';
import { FormBuilder, Validators } from '@angular/forms';
import { IProducto, ICategoria } from '../../interfaces';
import { CategoriaService } from '../../services/categoria.service';

@Component({
  selector: 'app-producto',
  standalone: true,
  imports: [
    PaginationComponent,
    LoaderComponent,
    ProductoListComponent,
    ProductoFormComponent
  ],
  templateUrl: './producto.component.html',
  styleUrls: ['./producto.component.scss']
})
export class ProductoComponent implements OnInit {
  public productoService: ProductoService = inject(ProductoService);
  public categoriaService: CategoriaService = inject(CategoriaService);
  public fb: FormBuilder = inject(FormBuilder);

  public categorias: ICategoria[] = [];
  public form = this.fb.group({
    id: [0],
    nombre: ['', Validators.required],
    descripcion: [''],
    precio: [0, Validators.required],
    cantidadStock: [0, Validators.required],
    categoriaId: ['', Validators.required] 
  });

  public isEdit: boolean = false;

  constructor() {
    effect(() => {
      console.log('productos updated', this.productoService.productos$());
    });

    effect(() => {
      console.log('categorias updated', this.categoriaService.categorias$());
      this.categorias = this.categoriaService.categorias$();
    });
  }

  ngOnInit() {
    this.productoService.getAll();
    this.categoriaService.getAll();
  }

  save(item: IProducto) {
    const categoriaId = Number(this.form.get('categoriaId')?.value);
    if (!categoriaId) return;

    item.categoria = { id: categoriaId };

    if (this.isEdit && item.id) {
      this.productoService.update(item);
    } else {
      this.productoService.save(item);
    }

    this.form.reset();
    this.isEdit = false;
  }

  edit(item: IProducto) {
    this.isEdit = true;
    this.form.patchValue({
      id: item.id || 0,
      nombre: item.nombre || '',
      descripcion: item.descripcion || '',
      precio: item.precio || 0,
      cantidadStock: item.cantidadStock || 0,
      categoriaId: item.categoria?.id?.toString() || ''
    });
  }

  delete(item: IProducto) {
    this.productoService.delete(item);
  }
}
