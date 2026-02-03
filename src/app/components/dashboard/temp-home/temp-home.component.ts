import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonService } from 'src/app/shared/service/common.service';

@Component({
  selector: 'app-temp-home',
  templateUrl: './temp-home.component.html',
  styleUrls: ['./temp-home.component.scss'],
})
export class TempHomeComponent implements OnInit {
  constructor(private commonService: CommonService, private router: Router) {}

  ngOnInit(): void {
    this.commonService
      .GetRoleWiseAuthorizePermission('/dashboard/default')
      .subscribe(
        (res: any) => {
          if (res == true) {
            this.router.navigate(['/dashboard/default']);
          } else {
            this.router.navigate(['settings/no-access']);
          }
        },
        (error: any) => {
          console.error(error);
          this.router.navigate(['settings/no-access']);
        }
      );
  }
}
