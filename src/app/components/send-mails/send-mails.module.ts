import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SendMailsToAllComponent } from './send-mails-to-all/send-mails-to-all.component';
import { SendMailsRoutingModule } from './mail-routing.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AngularEditorModule } from '@kolkov/angular-editor';



@NgModule({
  declarations: [
    SendMailsToAllComponent
  ],
  imports: [
    CommonModule,SendMailsRoutingModule,
    ReactiveFormsModule,
    // FormsModule,
    AngularEditorModule

  ]
})
export class SendMailsModule { }
