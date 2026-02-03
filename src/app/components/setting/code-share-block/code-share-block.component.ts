import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ModalDismissReasons, NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-code-share-block',
  templateUrl: './code-share-block.component.html',
  styleUrls: ['./code-share-block.component.scss']
})
export class CodeShareBlockComponent implements OnInit {

  public codeShareBlockForm: FormGroup;
  public codeShareBlockList = [];
  public totalRecords = 0;
  public pageNo = 1;
  public pageSize = 30;
  public actionPermission_list = [];
  public closeResult: string;
  public isEditOn = false;
  public data;

  constructor(
    private formBuilder: FormBuilder,
    public commonService: CommonService,
    private notifyService: NotificationService,
    private router: Router,
    private modalService: NgbModal,
    // private activeModal: NgbActiveModal
  ) { }

  ngOnInit(): void {
    this.createCodeShareBlockForm();
    this.getCodeShareBlockList();
  }

  createCodeShareBlockForm() {
    this.codeShareBlockForm = this.formBuilder.group({
      Air1: ['', Validators.required],
      Air2: ['', Validators.required]
    })
  }

  onSubmit() {
    let codeShareBlock = {
      "air1": this.codeShareBlockForm.controls.Air1.value.toUpperCase(),
      "air2": this.codeShareBlockForm.controls.Air2.value.toUpperCase()
    };
    this.commonService.postData(environment.codeShareBlock, codeShareBlock).subscribe(
      (res: any) => {
        if (res > 0) {
          console.log(res)
          this.notifyService.showSuccess("CodeShareBlock added successfully...", "Thanks!");
          this.codeShareBlockForm.reset();
          this.getCodeShareBlockList();
        }
        else {
          this.notifyService.showWarning("CodeShareBlock not created..", "Fail!");
        }
      },
      (error) => {
        this.notifyService.showWarning(typeof (error.error) == 'string' ? error.error : "CodeShareBlock not created..", "Fail!");
        console.log(error)
      }
    );
    // this.activeModal.dismiss();
    this.modalService.dismissAll();
    this.getCodeShareBlockList();
  }

  onEdit(codeShareBlock) {
    let obj = JSON.parse(JSON.stringify(codeShareBlock));
    obj.air1 = this.codeShareBlockForm.controls.Air1.value.toUpperCase();
    obj.air2 = this.codeShareBlockForm.controls.Air2.value.toUpperCase();
    this.commonService.postData(environment.codeShareBlockUpdate, obj).subscribe(
      (res: any) => {
        if (res > 0) {
          console.log(res)
          this.notifyService.showSuccess("CodeShareBlock updated successfully...", "Thanks!");
          this.codeShareBlockForm.reset();
          this.getCodeShareBlockList();
        }
        else {
          this.notifyService.showWarning("CodeShareBlock not updated..", "Fail!");
        }
      },
      (error) => {
        this.notifyService.showWarning(typeof (error.error) == 'string' ? error.error : "CodeShareBlock not updated..", "Fail!");
        console.log(error)
      }
    );
    // this.activeModal.dismiss();
    this.isEditOn = false;
    this.modalService.dismissAll();
  }

  onDelete(id) {
    this.commonService.getData(environment.codeShareBlockListDelete + '?id=' + id).subscribe(
      (res: any) => {
        if (res > 0) {
          console.log(res)
          this.notifyService.showSuccess("CodeShareBlock deleted successfully...", "Thanks!");
          this.codeShareBlockForm.reset();
          this.getCodeShareBlockList();
        }
        else {
          this.notifyService.showWarning("CodeShareBlock not deleted..", "Fail!");
        }
      },
      (error) => {
        this.notifyService.showWarning(typeof (error.error) == 'string' ? error.error : "CodeShareBlock not deleted..", "Fail!");
        console.log(error)
      }
    );

  }

  getCodeShareBlockList() {
    this.commonService.getData(environment.codeShareBlockList + `?pageNumber=${this.pageNo}&pageSize=${this.pageSize}`).subscribe(
      (res: any) => {
        this.codeShareBlockList = res.data;
        this.totalRecords = res.totalRecords;
        console.log(this.codeShareBlockList);
      },
      (error) => {
        console.log(error);
      }
    );
  }

  editRow(content, data) {
    this.data = data;
    this.isEditOn = true;
    this.codeShareBlockForm.controls.Air1.setValue(data.air1);
    this.codeShareBlockForm.controls.Air2.setValue(data.air2);
    this.openModal(content);
  }

  getMenuPermissionList() {
    this.commonService.GetRoleWiseActionsPermission(this.router.url).subscribe(
      (res: any) => {
        this.actionPermission_list = res;
      },
      (error) => {
        console.log(error);
        this.actionPermission_list = [];
      }
    );
  }

  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.getCodeShareBlockList();
  }

  openModal(content) {
    this.modalService.open(content, { ariaLabelledBy: 'modal-basic-title' }).result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }
}
