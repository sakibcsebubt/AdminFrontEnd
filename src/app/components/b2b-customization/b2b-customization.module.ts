import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';

import { B2BCustomizationTopicModule } from './topic/topic.component';
import { B2BCustomizationItemModule } from './item/item.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { B2BCustomizationRoutingModule } from './b2b-customization.routing.module';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxPaginationModule } from 'ngx-pagination';
import { TopicLogHistoryComponent } from './topic/topicLogHistory/topicLogHistory.component';
import { ItemLogHistoryComponent } from './item/itemLogHistory/itemLogHistory.component';
import { TopicUpdateComponent } from './topic/topicUpdate/topicUpdate.component';
import { B2BCustomizationCategoryComponent } from './category/category-b2b-customization.component';
import { CategoryLogComponent } from './category/category-log/category-log.component';
import { CategoryCreateUpdateModalComponent } from './category/create-update-modal/create-update-modal.component';
import { TopicCreateComponent } from './topic/topicCreate/topicCreate.component';
import { AddTopicItemComponent } from './item/add-topic-item/add-topic-item.component';
import { UpdateItemComponent } from './item/update-item/update-item.component';


@NgModule({
  declarations: [
    B2BCustomizationTopicModule,
    B2BCustomizationItemModule,
    TopicLogHistoryComponent,
    ItemLogHistoryComponent,
    TopicCreateComponent,
    TopicUpdateComponent,
    B2BCustomizationCategoryComponent,
    CategoryLogComponent,
    CategoryCreateUpdateModalComponent,
    AddTopicItemComponent,
    UpdateItemComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    B2BCustomizationRoutingModule,
    NgSelectModule,
    FormsModule,
    ReactiveFormsModule,
    NgxPaginationModule
  ]
})

export class B2BCustomizationModule {
}
