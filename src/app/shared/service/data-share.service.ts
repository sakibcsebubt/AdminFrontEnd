import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class DataShareService {

  private data = {};  
  constructor() { }
  
  setOption(option, value) {      
     this.data[option] = value;  
     console.log('share service',this.data)
   }  
   
   getOption() {  
     return this.data;  
   } 
}
