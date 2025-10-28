import { Component, effect, inject } from '@angular/core';
import { PaginationComponent } from '../../components/pagination/pagination.component';
import { CategoriaService } from '../../services/categoria.service';
import { LoaderComponent } from '../../components/loader/loader.component';
import { CategoriaListComponent } from '../../components/categoria/categoria-list/categoria-list.component';
import { CategoriaFormComponent } from '../../components/categoria/categoria-form/categoria-form.component';
import { FormBuilder, Validators } from '@angular/forms';
import { ICategoria } from '../../interfaces';

@Component({
  selector: 'app-categoria',
  standalone: true,
  imports: [
    PaginationComponent,
    LoaderComponent,
    CategoriaListComponent,
    CategoriaFormComponent
  ],
  templateUrl: './categoria.component.html',
  styleUrl: './categoria.component.scss'
})
export class CategoriaComponent {
  public categoriaService: CategoriaService = inject(CategoriaService);
  public fb: FormBuilder = inject(FormBuilder);
  public form = this.fb.group({
    id: [0],
    nombre: ['', Validators.required],
    descripcion: ['']
  });

  constructor() {
    this.categoriaService.getAll();

    effect(() => {
      console.log('categorias updated', this.categoriaService.categorias$());
    });
  }

  save(item: ICategoria) {
    item.id ? this.categoriaService.update(item) : this.categoriaService.save(item);
    this.form.reset();
  }

  delete(item: ICategoria) {
    console.log('delete', item);
    this.categoriaService.delete(item);
  }
}
