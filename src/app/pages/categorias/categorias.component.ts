import { Component, effect, inject, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { CategoriaService } from '../../services/categoria.service';
import { ICategoria } from '../../interfaces';
import { CategoriaFormComponent } from '../../components/categoria/categoria-form/categoria-form.component';
import { CategoriaListComponent } from '../../components/categoria/categoria-list/categoria-list.component';
import { LoaderComponent } from '../../components/loader/loader.component';
import { PaginationComponent } from '../../components/pagination/pagination.component';
import { AuthService } from '../../services/auth.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-categorias',
  standalone: true,
  imports: [
    CommonModule,
    CategoriaFormComponent,
    CategoriaListComponent,
    LoaderComponent,
    PaginationComponent
  ],
  templateUrl: './categorias.component.html',
  styleUrl: './categorias.component.scss'
})
export class CategoriasComponent implements OnInit {
  public categoriaService: CategoriaService = inject(CategoriaService);
  public fb: FormBuilder = inject(FormBuilder);
  public areActionsAvailable: boolean = false;
  public authService: AuthService = inject(AuthService);
  public route: ActivatedRoute = inject(ActivatedRoute);

  public isEdit: boolean = false;

  public form = this.fb.group({
    id: [0],
    nombre: ['', Validators.required],
    descripcion: ['']
  });

  constructor() {
    effect(() => {
      console.log('categorias updated', this.categoriaService.categorias$());
    });
  }

  ngOnInit() {
    this.categoriaService.getAll();
    this.route.data.subscribe(data => {
      this.areActionsAvailable = this.authService.areActionsAvailable(data['authorities'] ? data['authorities'] : []);
      console.log('areActionsAvailable', this.areActionsAvailable);
    });
  }

  save(categoria: ICategoria) {
    if (this.isEdit && categoria.id) {
      this.categoriaService.update(categoria);
    } else {
      this.categoriaService.save(categoria);
    }
    this.form.reset();
    this.isEdit = false;
  }

  edit(categoria: ICategoria) {
    this.isEdit = true;
    this.form.patchValue({
      id: categoria.id || 0,
      nombre: categoria.nombre || '',
      descripcion: categoria.descripcion || ''
    });
  }

  delete(categoria: ICategoria) {
    if (categoria.id) {
      this.categoriaService.delete(categoria.id!);
    }
  }
}
