import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ClientSettings } from 'src/settings/clientSettings';
import { Menu } from '../../service/nav.service';
import { environment } from 'src/environments/environment';
import { CommonService } from '../../service/common.service';
import { Observable } from 'rxjs';
import { debounceTime, distinctUntilChanged, map } from 'rxjs/operators';
import { menulist } from 'src/app/components/menus/menulist';
import { NgbTypeaheadSelectItemEvent } from '@ng-bootstrap/ng-bootstrap';

// const states: string[] = ['Alabama', 'Alaska', 'American Samoa', 'Arizona', 'Arkansas', 'California', 'Colorado',
// 'Connecticut', 'Delaware', 'District Of Columbia', 'Federated States Of Micronesia', 'Florida', 'Georgia',
// 'Guam', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky', 'Louisiana', 'Maine',
// 'Marshall Islands', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota', 'Mississippi', 'Missouri', 'Montana',
// 'Nebraska', 'Nevada', 'New Hampshire', 'New Jersey', 'New Mexico', 'New York', 'North Carolina', 'North Dakota',
// 'Northern Mariana Islands', 'Ohio', 'Oklahoma', 'Oregon', 'Palau', 'Pennsylvania', 'Puerto Rico', 'Rhode Island',
// 'South Carolina', 'South Dakota', 'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virgin Islands', 'Virginia',
// 'Washington', 'West Virginia', 'Wisconsin', 'Wyoming'];

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class SidebarComponent implements OnInit {
  public menuItems: Menu[];
  public navMenuItem = [];
  public url: any;
  public userEmail = '';
  public userRole = '';
  public menus = [];
  clientInfo: any;
  client: ClientSettings = new ClientSettings();
  allFlattenedMenus = [];
  flattenedMenuList = [];
  public menuIdsToOpen = [];

  public menuSearchModel: string;

  public menuSearch = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(200),
      distinctUntilChanged(),
      map((term) =>
        term.length < 2
          ? []
          : this.flattenedMenuList
              .filter(
                (m) =>
                  m.menuCaption.toLowerCase().indexOf(term.toLowerCase()) > -1
              )
              .slice(0, 10)
      )
    );

  public menuToText = (menu: any) => menu.menuCaption;

  static emailsWithUserMenuAccess: string[] = [ "techadmin@email.com", "admin@email.com" ];

  constructor(private router: Router,
    private commonService: CommonService) {
    this.getAllRoleWiseMenuPermission();
    this.clientInfo = this.client.getClientInfo();
  }

  getAllRoleWiseMenuPermission() {
    this.commonService.getData(environment.roleWiseMenuList).subscribe(
      (res: any) => {
        const mList = res.data.filter(menu => {
          if(menu.menuCaption == "User Management" || menu.menuName == "UserManagement") {
            return SidebarComponent.emailsWithUserMenuAccess.includes(this.userEmail);
          } else {
            return true;
          }
        });

        this.menus = mList;
        this.commonService.Menulist = mList;
        this.PrepareMenu(this.menus);
        this.flattenMenuList(this.menus);
        this.openActiveMenuUponPageLoad();
      });
  }

  PrepareMenu(menu: any) {
    menu.forEach((item) => {
      const menuToInsert = {
        path: item.pageUrl,
        title: item.menuCaption,
        type: 'link',
        icon: item.menuIconClass === '' ? 'home' : item.menuIconClass,
        badgeType: 'primary',
        active: false,
        children: [],
        menuId: item.menuId,
        parentId: item.parentId,
      };
      if (item.children.length === 0) {
        delete menuToInsert.children;
      } else {
        menuToInsert.type = 'sub';
        delete menuToInsert.path;
      }
      this.navMenuItem.push(menuToInsert);
      // child 1
      if (item.children.length > 0) {
        item.children.forEach((ch: any) => {
          const menuToInsert2 = {
            title: ch.menuCaption,
            type: 'link',
            icon: ch.menuIconClass === '' ? 'align-left' : ch.menuIconClass,

            path: ch.pageUrl,
            children: [],
            menuId: ch.menuId,
            parentId: ch.parentId,
          };
          if (ch.children.length === 0) {
            delete menuToInsert2.children;
          } else {
            menuToInsert2.type = 'sub';
            delete menuToInsert2.path;
          }
          menuToInsert.children.push(menuToInsert2);
          if (ch.children.length > 0) {
            ch.children.forEach((ch2) => {
              const menuToInsert3 = {
                path: ch2.pageUrl,
                title: ch2.menuCaption,
                type: 'link',
                icon:
                  ch2.menuIconClass === '' ? 'align-left' : ch2.menuIconClass,
                children: [],
                menuId: ch2.menuId,
                parentId: ch2.parentId,
              };
              if (ch2.children.length === 0) {
                delete menuToInsert3.children;
              } else {
              }
              menuToInsert2.children.push(menuToInsert3);
            });
          }
        });
      }
      this.menuItems = this.navMenuItem;
    });
  }

  toggleNavActive(item) {
    if (!item.active) {
      this.menuItems.forEach((a) => {
        if (this.menuItems.includes(item)) {
          a.active = false;
        }
        if (!a.children) {
          return false;
        }
        a.children.forEach((b) => {
          if (a.children.includes(item)) {
            b.active = false;
          }
        });
      });
    }

    if(this.menuIdsToOpen.includes(item.menuId)) {
      item.active = false;
    } else {
      item.active = !item.active;
    }

    this.menuIdsToOpen = [];
  }

  ngOnInit() {
    this.userEmail = JSON.parse(localStorage.getItem('authModel'))?.email;
    this.userRole = JSON.parse(localStorage.getItem('authModel'))?.role;
  }

  flattenMenuList(menuList, parent?) {
    if (!menuList || menuList.length < 1) return;

    for (const menu of menuList) {
      if (!menu.children || menu.children.length == 0) {
        this.flattenedMenuList.push({
          menuCaption: parent
            ? `${menu.menuCaption} - ${parent.menuCaption}`
            : menu.menuCaption,
          parentMenuId: menu.parentMenuId,
          pageUrl: menu.pageUrl,
          id: menu.menuId,
        });
      }

      this.allFlattenedMenus.push({
        menuCaption: parent
          ? `${menu.menuCaption} - ${parent.menuCaption}`
          : menu.menuCaption,
        parentMenuId: menu.parentMenuId,
        pageUrl: menu.pageUrl,
        id: menu.menuId,
      });

      this.flattenMenuList(menu.children, menu);
    }
  }

  openActiveMenuUponPageLoad() {
    let urlToMatch = this.router.url;
    if(this.router.url === '/') {
      urlToMatch = "/dashboard/default";
    }

    let menuToActivate = this.allFlattenedMenus.filter(
      (menu) => menu.pageUrl == urlToMatch
    )[0];

    // If exact match is not found
    if (!menuToActivate) {
      menuToActivate = this.allFlattenedMenus.filter((menu) => {
        const pageUrlWithoutParm = urlToMatch.substring(
          0,
          urlToMatch.lastIndexOf('/')
        );

        return menu.pageUrl == pageUrlWithoutParm;
      })[0];
    }

    if (menuToActivate) {
      let ancestors = [];
      this.getMenuAncestors(menuToActivate.id, ancestors);

      this.menuIdsToOpen = [];

      this.menuIdsToOpen.push(menuToActivate.id);
      this.menuIdsToOpen.push(...ancestors);
    }
  }

  onMenuSearchItemSelected(event: NgbTypeaheadSelectItemEvent) {
    if (event.item && event.item.pageUrl) {
      const selectedMenuId = event.item.id;

      let ancestors = [];
      this.getMenuAncestors(selectedMenuId, ancestors);

      this.menuIdsToOpen = [];

      this.menuIdsToOpen.push(selectedMenuId);
      this.menuIdsToOpen.push(...ancestors);

      this.router.navigate([event.item.pageUrl]);
    }
  }

  getMenuAncestors(menuId: number, ancestors: number[]): void {
    const current = this.allFlattenedMenus.filter(
      (menu) => menu.id == menuId
    )[0];

    if (current.parentMenuId != -1) {
      ancestors.push(current.parentMenuId);

      this.getMenuAncestors(current.parentMenuId, ancestors);
    } else {
      return;
    }
  }
}
