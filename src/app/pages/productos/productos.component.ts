import { Component, effect, inject, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ProductoService } from '../../services/producto.service';
import { CategoriaService } from '../../services/categoria.service';
import { IProducto, ICategoria } from '../../interfaces';
import { ProductoFormComponent } from '../../components/producto/producto-form/producto-form.component';
import { ProductoListComponent } from '../../components/producto/producto-list/producto-list.component';
import { LoaderComponent } from '../../components/loader/loader.component';
import { PaginationComponent } from '../../components/pagination/pagination.component';
import { AuthService } from '../../services/auth.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [
    CommonModule,
    ProductoFormComponent,
    ProductoListComponent,
    LoaderComponent,
    PaginationComponent
  ],
  templateUrl: './productos.component.html',
  styleUrls: ['./productos.component.scss']
})
export class ProductosComponent implements OnInit {
  public productoService: ProductoService = inject(ProductoService);
  public categoriaService: CategoriaService = inject(CategoriaService);
  public fb: FormBuilder = inject(FormBuilder);
  public authService: AuthService = inject(AuthService);
  public route: ActivatedRoute = inject(ActivatedRoute);

  public areActionsAvailable: boolean = false;
  public isEdit: boolean = false;
  public categorias: ICategoria[] = [];

  public form = this.fb.group({
    id: [0],
    nombre: ['', Validators.required],
    descripcion: [''],
    precio: [0, Validators.required],
    cantidadStock: [0, Validators.required],
    categoriaId: ['', Validators.required]
  });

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

    this.route.data.subscribe(data => {
      this.areActionsAvailable = this.authService.areActionsAvailable(data['authorities'] ?? []);
      console.log('areActionsAvailable', this.areActionsAvailable);
    });
  }

  save(producto: IProducto) {
    const categoriaId = Number(this.form.get('categoriaId')?.value);
    if (!categoriaId) return;

    producto.categoria = { id: categoriaId };

    if (this.isEdit && producto.id) {
      this.productoService.update(producto);
    } else {
      this.productoService.save(producto);
    }

    this.form.reset();
    this.isEdit = false;
  }

  edit(producto: IProducto) {
    this.isEdit = true;
    this.form.patchValue({
      id: producto.id || 0,
      nombre: producto.nombre || '',
      descripcion: producto.descripcion || '',
      precio: producto.precio || 0,
      cantidadStock: producto.cantidadStock || 0,
      categoriaId: producto.categoria?.id?.toString() || ''
    });
  }

  delete(producto: IProducto) {
    if (producto.id) {
      this.productoService.delete(producto);
    }
  }
}
