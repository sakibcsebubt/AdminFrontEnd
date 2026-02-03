import { Component, OnInit } from '@angular/core';
import { ClientSettings } from 'src/settings/clientSettings';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ReleaseNoteModalComponent } from '../release-note-modal/release-note-modal.component';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss']
})

export class FooterComponent implements OnInit {
  client: ClientSettings = new ClientSettings();
  clientInfo: any;
  releaseNoteIndex: string[];
  version: string;
  fetchedData: any;
  currentYear: number;

  constructor(private modalService: NgbModal) {
  }

  ngOnInit() {
    this.clientInfo = this.client.getClientInfo();
    this.currentYear = new Date().getFullYear();
    this.fetchReleaseNoteIndex();
  }

  OpenReleaseNote(content) {
    this.modalService.open(content, { size: 'xl', backdrop: 'static', scrollable: true }).result.then(() => {
    }, () => {
    });
  }

  fetchReleaseNoteIndex() {
    fetch('/assets/release/index.json', {
      method: "GET",
      headers: {
        "Accept": "*/*"
      }
    })
      .then((res: any) => res.json())
      .then((releaseNoteIndex) => {
        this.releaseNoteIndex = releaseNoteIndex.releaseNotes;
        this.version = this.releaseNoteIndex[0]; 
      });
  }

  openReleaseNoteModal() {
    const modalRef = this.modalService.open(ReleaseNoteModalComponent, { size: "xl", ariaLabelledBy: "modal-basic-title", scrollable: true });
    modalRef.componentInstance.releaseVersions = this.releaseNoteIndex;
  }
}
