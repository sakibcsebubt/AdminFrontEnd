import { Component, Input, OnInit, SimpleChanges } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { RearrangeItemInterface } from './IRearrangeItem';
import { moveItemInArray, CdkDragDrop } from '@angular/cdk/drag-drop';
import { environment } from 'src/environments/environment';
import { Router } from '@angular/router';

@Component({
  selector: 'app-itemRearrange',
  templateUrl: './itemRearrange.component.html',
  styleUrls: ['itemRearrange.component.scss']
})

export class ItemRearrangeComponent implements OnInit {

  @Input() data;
  @Input() topicId;

  pageSize = 10;
  pageNo = 1;
  totalRecords = 0;
  public items: RearrangeItemInterface[] = [];
  public originalItems: RearrangeItemInterface[] = [];
  public topicID = null;

  constructor(private activeModal: NgbActiveModal,
    public commonService: CommonService,
    public notifyService: NotificationService,
    private router: Router) { }

  ngOnInit(): void {
    this.items = [...this.data]; // Use the spread operator to create a copy
    this.originalItems = [...this.data];
    this.topicID = this.topicId;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.data) {
      this.items = [...this.data];
      this.originalItems = [...this.data];
    }
  }

  drop(event: CdkDragDrop<RearrangeItemInterface[]>): void {
    moveItemInArray(
      this.items,
      event.previousIndex,
      event.currentIndex
    );
  }

  saveRearrangedItems() {
    const newOrder = this.items.map(item => ({
      id: item.id,
      order: this.items.indexOf(item),
      topicId: this.topicID
    }));

    this.commonService.putData(environment.rearrangeItemsB2BCustomization, newOrder)
      .subscribe(
        (response: any) => {
          if (response.isSuccess === true) {
            this.originalItems = [...this.items];
            this.notifyService.showSuccess(response.message, 'Success');
            this.close(true, true);
          }
          else {
            this.notifyService.showError(response.message, 'Fail');
            this.activeModal.close(false);
          }
        },
        error => {
          console.error('Error updating order:', error);
          this.notifyService.showError('Failed to Rearrange Items.', error);
          this.activeModal.close(false);
        }
      );
  }

  public close(response: boolean, isSuccess: boolean): void {
    this.activeModal.close({ response, isSuccess });
  }
}