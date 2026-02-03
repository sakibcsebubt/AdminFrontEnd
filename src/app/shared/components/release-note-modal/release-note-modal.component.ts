import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-release-note-modal',
  templateUrl: './release-note-modal.component.html',
  styleUrls: ['./release-note-modal.component.scss'],
})
export class ReleaseNoteModalComponent implements OnInit {
  @Input() releaseVersions?: string[];
  public releaseNote = '';
  public selectedVersionIndex = 0;

  constructor(public activeModal: NgbActiveModal) {}

  ngOnInit(): void {
    this.fetchReleaseNote(this.releaseVersions[this.selectedVersionIndex]);
  }

  onVersionChanged() {
    this.fetchReleaseNote(this.releaseVersions[this.selectedVersionIndex]);
  }

  fetchReleaseNote(releaseVersion: string) {
    fetch(`/assets/release/${releaseVersion}.txt`, {
      method: 'GET',
      headers: {
        Accept: '*/*',
      },
    })
      .then((res: any) => res.text())
      .then((releaseNote) => {
        this.releaseNote = releaseNote;
      });
  }
}
