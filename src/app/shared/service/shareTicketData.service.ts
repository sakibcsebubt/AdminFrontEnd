import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class SharedTicketDataService {

  private dataObject: any;

  constructor() { }

  setData(obj: any) {
    this.dataObject = obj;
  }

  getData() {
    return this.dataObject;
  }
}
