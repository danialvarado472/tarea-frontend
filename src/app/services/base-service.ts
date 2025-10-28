import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { IResponse } from '../interfaces';
import { Injectable, inject } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class BaseService<T> {
  protected source!: string;
  protected http = inject(HttpClient);

  public find(id: string | number): Observable<IResponse<T>> {
    return this.http.get<IResponse<T>>(this.source + '/' + id);
  }

  public findAll(): Observable<IResponse<T[]>> {
    return this.http.get<IResponse<T[]>>(this.source);
  }

  public findAllWithParams(params: any = {}): Observable<IResponse<T[]>> {
    return this.http.get<IResponse<T[]>>(this.source, { params: this.buildUrlParams(params) });
  }

  public findAllWithParamsAndCustomSource(customUrlSource: string, params: any = {}): Observable<IResponse<T[]>> {
    return this.http.get<IResponse<T[]>>(`${this.source}/${customUrlSource}`, { params: this.buildUrlParams(params) });
  }

  public add(data: {}): Observable<IResponse<T>> {
    return this.http.post<IResponse<T>>(this.source, data);
  }

  public addWithParams(params: any = {}, data: {}): Observable<IResponse<T>> {
    return this.http.post<IResponse<T>>(this.source, data, { params: this.buildUrlParams(params) });
  }

  public addCustomSource(customUrlSource: string, data: {}): Observable<IResponse<T>> {
    return this.http.post<IResponse<T>>(`${this.source}/${customUrlSource}`, data);
  }

  public edit(id: number | undefined, data: {}): Observable<IResponse<T>> {
    return this.http.put<IResponse<T>>(this.source + '/' + id, data);
  }

  public customEdit(data: {}): Observable<IResponse<T>> {
    return this.http.put<IResponse<T>>(this.source, data);
  }

  public editCustomSource(customUrlSource: string, data: {}): Observable<IResponse<T>> {
    return this.http.put<IResponse<T>>(`${this.source}${customUrlSource ? '/' + customUrlSource : ''}`, data);
  }

  // ✅ Ajustado para respuestas vacías (204/200 sin body) y sin parseo JSON
  public del(id: any): Observable<null> {
    return this.http
      .delete(`${this.source}/${id}`, {
        responseType: 'text',   // evita SyntaxError por body vacío
        observe: 'response',    // tolera 204/200 sin body
      })
      .pipe(map((_res: HttpResponse<string>) => null));
  }

  // ✅ Igual que del(), pero con source custom
  public delCustomSource(customUrlSource: string): Observable<null> {
    return this.http
      .delete(`${this.source}/${customUrlSource}`, {
        responseType: 'text',
        observe: 'response',
      })
      .pipe(map((_res: HttpResponse<string>) => null));
  }

  public buildUrlParams(params: any = {}) {
    let queryParams = new HttpParams();
    Object.keys(params).forEach(key => {
      queryParams = queryParams.append(key, params[key]);
    });
    return queryParams;
  }
}
