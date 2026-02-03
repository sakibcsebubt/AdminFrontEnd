import { Component, ElementRef, HostListener, Input, OnInit, ViewChild } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NotificationService } from '../../../shared/service/notification.service';
import { CommonService } from '../../../shared/service/common.service';
import { environment } from '../../../../environments/environment';
import { ClientSettings } from '../../../../settings/clientSettings';
import { SignalrService } from '../../../shared/service/signalR.Service';

@Component({
  selector: 'app-chat-new',
  templateUrl: 'chat-new.component.html',
  styleUrls: ['chat-new.component.scss']
})
export class ChatNewComponent implements OnInit {

  @Input() agentId: string;
  @Input() supportId: string;
  @Input() data: any;
  @Input() isClosed: boolean;

  @ViewChild('chatContainer', { static: true }) private chatContainer: ElementRef;

  public supportForm: FormGroup;
  public historyList = [];
  clientInfo: any;
  client: ClientSettings = new ClientSettings();
  public localURL = '';
  public staticURL = 'wwwroot/Uploads/Support/';
  fileEvent: any = null;
  inChatSearch = '';
  public MatchedValues = [];
  MarkIndex = 0;
  private pageNumber = 1;
  private pageSize = 10;
  private loading = false;
  private totalPages: number;
  private lastSupportHistoryId: number;

  userScrolling: boolean = false;

  constructor(
    private activeModal: NgbActiveModal,
    private datePipe: DatePipe,
    private formBuilder: FormBuilder,
    private notifyService: NotificationService,
    private commonService: CommonService,
    private signalRService: SignalrService,

  ) {
    window.addEventListener('wheel', () => this.userScrolling = true);
  }

  ngOnInit(): void {
    this.createSupportForm();
    this.getHistoryList();
    this.clientInfo = this.client.getClientInfo();
    this.localURL = environment.baseUrl + this.staticURL;
    this.signalRService.currentSupportId.subscribe((res) => {
      console.log('current notification id', res)
      if (res === this.supportId.toString()) {
        console.log('Support Id: ', this.supportId);
        console.log('Last Support History Id: ', this.lastSupportHistoryId);
        this.getLatestHistory(true, this.lastSupportHistoryId);
      }
    });
  }

  @HostListener('document:scroll', ['$event'])
  onScroll(event: any) {
    if (!this.userScrolling) return;
    if (event.target.scrollTop < 400 && !this.loading && this.pageNumber < this.totalPages) {
      this.pageNumber++;
      if (this.pageNumber <= this.totalPages) {
        this.getHistoryList(true);
      }
    }
  }

  public close() {
    this.activeModal.close(false);
  }

  createSupportForm() {
    this.supportForm = this.formBuilder.group({
      id: [0],
      agentId: [null, Validators.required],
      fileNames: [''],
      message: ['', Validators.required],
      subjectId: [null, Validators.required],
    });
  }

  getHistoryList(prepend: boolean = false) {
    this.loading = true;
    this.commonService.getData(environment.getSupportHistoriesByAgentList + '/' + this.agentId + '/' + this.supportId + '/' + false + `?pageNumber=${this.pageNumber}&pageSize=${this.pageSize}`).subscribe(
      (res: any) => {
        this.totalPages = res.totalPages;
        const newMessages = res.data.map(item => {
          const words = item.message.split(' ');
          const result = words.map(word => {
            if (word.length > 45) {
              const regex = new RegExp(`.{1,${15}}`, 'g');
              return word.match(regex).join(' ');
            } else {
              return word;
            }
          });
          item.message = result.join(' ');
          return item;
        });

        if (prepend) {
          this.historyList = [...newMessages, ...this.historyList];
        } else {
          this.historyList = newMessages;
          setTimeout(() => {
            this.ScrollToView(this.historyList[this.historyList.length - 1].id);
          }, 100);
        }
        this.lastSupportHistoryId = this.getLastSupportHistoryId(this.historyList);
        this.loading = false;
      },
      (error) => {
        console.log(error);
        this.loading = false;
      }
    );
  }

  getLatestHistory(prepend: boolean = false, lastSupportHistoryId: number = 0) {
    this.loading = true;
    this.commonService.getData(environment.getRemainingSupportHistoriesByAgentList + '/' + this.lastSupportHistoryId + '/' + this.agentId + '/' + this.supportId + '/' + false).subscribe(
      (res: any) => {
        this.totalPages = res.totalPages;
        const newMessages = res.map(item => {
          const words = item.message.split(' ');
          const result = words.map(word => {
            if (word.length > 45) {
              const regex = new RegExp(`.{1,${15}}`, 'g');
              return word.match(regex).join(' ');
            } else {
              return word;
            }
          });
          item.message = result.join(' ');
          return item;
        });

        if (prepend) {
          this.historyList = [...this.historyList, ...newMessages];
        } else {
          this.historyList = res;
        }
        this.lastSupportHistoryId = this.getLastSupportHistoryId(this.historyList);
        this.loading = false;
        setTimeout(() => {
          this.ScrollToView(this.historyList[this.historyList.length - 1].id);
        }, 1000);
      },
      (error) => {
        console.log(error);
        this.loading = false;
      }
    );
  }

  getLastSupportHistoryId(historyList: any[]) {
    if (historyList != null && historyList.length > 0) {
      let tempHistoryList = [...historyList];
      tempHistoryList.sort((a, b) => a.id - b.id);
      const lastObject = tempHistoryList[tempHistoryList.length - 1];
      return lastObject.id;
    }
    return 0;
  }

  onFileSelected(event) {
    this.fileEvent = event;
    const files: FileList = this.fileEvent.target.files;
    if (files && files.length > 0) {
      const fileNames = [];
      for (let i = 0; i < files.length; i++) {
        fileNames.push(files[i].name);
      }
      this.supportForm.controls.fileNames.setValue(fileNames);
    }
  }


  RemoveFile(fileName: string) {
    const fileNames = this.supportForm.controls.fileNames.value;
    const index = fileNames.indexOf(fileName);
    if (index !== -1) {
      fileNames.splice(index, 1);
      this.supportForm.controls.fileNames.setValue(fileNames);

      const dataTransfer = new DataTransfer();
      const files: FileList = this.fileEvent.target.files;

      for (let i = 0; i < files.length; i++) {
        if (files[i].name !== fileName) {
          dataTransfer.items.add(files[i]);
        }
      }

      this.fileEvent.target.files = dataTransfer.files;
    }
  }

  public onPaste(event: ClipboardEvent): void {
    const clipboardData = event.clipboardData;
    if (clipboardData) {
      const items = clipboardData.items;
      //  && items[0].type.indexOf('image') !== -1
      if (items.length > 0) {
        const blob = items[0].getAsFile();
        if (blob) {
          this.supportForm.controls.fileName.setValue(blob.name);

          if (!this.fileEvent) {
            this.fileEvent = {
              target: {
                files: [
                  blob
                ]
              }
            }
          } else {
            this.fileEvent.target.files.push(blob);
          }
          // const reader = new FileReader();
          // reader.onload = (event: ProgressEvent<FileReader>) => {
          //   if (event.target) {
          //   }
        }

        // reader.readAsDataURL(blob);
      }
    }
  }

  onDrop(event) {
    event.stopPropagation();
    event.preventDefault();

    let files = event.dataTransfer.files;

    // for (let i=0, file; file=files[i]; i++) {
    const file = files[0];
    if (file) {
      this.supportForm.controls.fileName.setValue(file.name);

      if (!this.fileEvent) {
        this.fileEvent = {
          target: {
            files: [
              file
            ]
          }
        }
      } else {
        this.fileEvent.target.files.push(file);
      }

      // if (file.type.match(/image.*/)) {
      // var reader = new FileReader();
      // reader.onload = function(e2) {
      // }
      // reader.readAsDataURL(file);
      // }
      // }
    }
  }

  onSubmit() {
    if (this.fileEvent !== null) {
      const files: FileList = this.fileEvent.target.files;
      if (files && files.length > 0) {
        console.log("total length" + files.length)
        const formData = new FormData();
        for (let i = 0; i < files.length; i++) {
          const file: File = files[i];
          formData.append('files', file);
        }
        this.commonService.postDataWithImage(environment.historyFileUpload + '?SupportId=' + this.supportId, formData).subscribe((res) => {
          if (res.isUploaded === true) {
            const uploadedFileNames = res.fileNames;
            this.supportForm.controls.fileNames.setValue(uploadedFileNames);
            this.fileEvent = null;
            this.SubmitMessage();
            this.getHistoryList(true);
          } else {
            this.notifyService.showWarning(res.message, 'Fail');
          }
        },
          () => {
            this.notifyService.showWarning('Something Went Wrong', 'Error');
          });
      }
    } else {
      this.SubmitMessage();
    }
  }

  SubmitMessage() {
    console.log(this.supportForm.controls.fileNames.value)
    if (((this.supportForm.controls.message.value ?? '').trim() === '')
      && ((this.supportForm.controls.fileNames.value) === '')) {
      this.notifyService.showInfo('Write A Message Or Select A File', 'Info!');
      return;
    }
    const historyObj = {
      id: this.supportForm.controls.id.value,
      supportId: this.supportId,
      agentId: this.agentId,
      fileNames: this.supportForm.controls.fileNames.value ?? [],
      message: this.supportForm.controls.message.value ?? '',
      isAgent: false
    };
    this.commonService.postData(environment.supportHistory, historyObj).subscribe(
      (res: any) => {
        if (res.isSuccess === true) {
          this.getLatestHistory(true, this.lastSupportHistoryId);
          this.supportForm.controls.fileNames.setValue('');
        } else {
          this.notifyService.showWarning(res.message, 'Fail');
        }
        this.supportForm.patchValue({
          message: null,
          fileName: null
        })
      },
      () => {
        this.notifyService.showWarning('Something Went Wrong', 'Error!');
      }
    );
  }

  RemoveFile1() {
    this.supportForm.controls.fileNames.setValue([]);
    this.fileEvent = null;
  }

  SearchInChat(flag: 0 | 1) {
    this.historyList.forEach(item => {
      document.getElementById(item.id.toString()).innerHTML = item.message;
    });
    this.MatchedValues = [];
    if (this.inChatSearch !== null && this.inChatSearch.trim() !== '') {
      this.MatchedValues = this.historyList.filter(x => x.message.toLowerCase().includes(this.inChatSearch.toLowerCase()));
      this.MatchedValues.forEach((item, index) => {
        const target = document.getElementById(item.id.toString());
        const text = target.innerHTML;
        target.innerHTML = text.toLowerCase().replace(new RegExp(this.inChatSearch.toLowerCase(), 'g'), `<span style="color: black; background: yellow">${this.inChatSearch}</span>`);
      });
      this.MarkIndex = flag === 1 ? this.MatchedValues.length - 1 : this.MarkIndex;
      this.Mark();
    }
  }

  Mark() {
    if (this.MatchedValues.length > 0) {
      this.ScrollToView(this.MatchedValues[this.MarkIndex].id);
      const target = document.getElementById(this.MatchedValues[this.MarkIndex].id.toString());
      const textToSet = this.historyList.find(x => x.id === this.MatchedValues[this.MarkIndex].id)?.message;
      target.innerHTML = textToSet.toLowerCase().replace(new RegExp(this.inChatSearch.toLowerCase(), 'g'), `<span style="color: black; background: greenyellow; font-size: 1.3rem">${this.inChatSearch}</span>`);
    }
  }

  clearSearch() {
    this.inChatSearch = '';
    this.SearchInChat(1);
  }

  Next(val: 1 | -1) {
    this.MarkIndex = this.MarkIndex + val;
    this.MarkIndex = this.MarkIndex < 0 ? this.MatchedValues.length - 1 :
      this.MarkIndex > this.MatchedValues.length - 1 ? 0 : this.MarkIndex;
    this.SearchInChat(0);
  }

  ScrollToView(id) {
    const sTarget = document.getElementById(id) as HTMLElement;
    if (sTarget !== null && sTarget !== undefined) {
      sTarget.scrollIntoView({ behavior: 'smooth' });
    }
  }

  getFirstLetters(str) {
    if (str !== null && str !== undefined)
      return str?.trim()?.split(' ')?.map(word => word.charAt(0))?.join('').toUpperCase();
  }

  checkURL(url) {
    return (url.toLowerCase().match(/\.(jpeg|jpg|gif|png)$/) != null);
  }
}
