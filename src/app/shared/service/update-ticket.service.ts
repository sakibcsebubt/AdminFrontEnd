import { Injectable } from "@angular/core";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { UpdateTicketInfoComponent } from "../update-ticket-info/update-ticket-info.component";

@Injectable({
    providedIn: 'root'
})

export class UpdateTicketInfoService {
    constructor(private modalService: NgbModal) { }

    public getTicketInfo(data: any = null): Promise<boolean> {
        const modalReference = this.modalService.open(UpdateTicketInfoComponent, {size: 'lg'});
        modalReference.componentInstance.data = data;
        return modalReference.result;
    }
}