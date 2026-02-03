import { Injectable } from '@angular/core';
import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import { FileDownloadLoaderComponent } from 'src/app/components/reports/file-download-loader/file-download-loader.component';
import { ComponentRef } from '@angular/core';
import {NotificationService} from 'src/app/shared/service/notification.service';

@Injectable({
  providedIn: 'root'
})
export class FileDownloadService {
  private overlayRef: OverlayRef = null;
  private componentRef: ComponentRef<FileDownloadLoaderComponent>;

  constructor(private overlay: Overlay,
    private notifyService: NotificationService
  ) {}

  public downloadCount = 0;
  public maxDownloadCount = 2;

  public isMaxDownload = false;

  openLoader() {
    this.downloadCount += 1;
    
    if (this.downloadCount <= this.maxDownloadCount) {
      if (!this.overlayRef) {
        this.overlayRef = this.overlay.create({
          hasBackdrop: true,
          backdropClass: 'dark-backdrop',
          positionStrategy: this.overlay.position().global().centerHorizontally().centerVertically()
        });
  
        const loaderPortal = new ComponentPortal(FileDownloadLoaderComponent);
        this.componentRef = this.overlayRef.attach(loaderPortal);
      }
      
      this.componentRef.instance.downloadCount = this.downloadCount;
    } else {
      this.notifyService.showWarning('You can not download more than '+this.maxDownloadCount+' file at a time', 'Warning')
      this.downloadCount -= 1;
      this.isMaxDownload = true;
    }
  }

  closeLoader() {
    this.downloadCount -= 1;
    if (this.downloadCount <= 0 && this.overlayRef) {
      this.overlayRef.detach();
      this.overlayRef = null;
    } else if (this.overlayRef) {
      this.componentRef.instance.downloadCount = this.downloadCount;
    }
  }
}