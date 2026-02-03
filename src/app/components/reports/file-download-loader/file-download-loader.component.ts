import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'app-file-download-loader',
  templateUrl: './file-download-loader.component.html',
  styleUrls: ['./file-download-loader.component.scss']
})
export class FileDownloadLoaderComponent implements OnInit {

  @Input() downloadCount: number;

  constructor() { }

  ngOnInit(): void {
  }

}
