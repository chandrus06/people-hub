import { Component, EventEmitter, Inject, Input, OnChanges, Output, PLATFORM_ID, SimpleChanges } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { SidebarModule } from 'primeng/sidebar';
import { MenuModule } from 'primeng/menu';
import { MenuItem } from 'primeng/api';

@Component({
  selector: 'app-sidenavbar',
  standalone: true,
  imports: [CommonModule, SidebarModule, MenuModule],
  templateUrl: './sidenavbar.component.html',
  styleUrl: './sidenavbar.component.scss'
})
export class SidenavbarComponent implements OnChanges {
  @Input() visible: boolean = false;
  @Output() visibleChange = new EventEmitter<boolean>();

  @Input() collapsed: boolean = false;
  @Output() collapsedChange = new EventEmitter<boolean>();

  @Input() mobileOpen: boolean = false;
  @Output() mobileOpenChange = new EventEmitter<boolean>();

  private readonly baseItems: Array<{ label: string; icon: string; routerLink: string }> = [
    { label: 'Dashboard', icon: 'pi pi-home', routerLink: '/dashboard' },
    { label: 'Login / Logout', icon: 'pi pi-clock', routerLink: '/attendance' },
    { label: 'User List', icon: 'pi pi-users', routerLink: '/user-list' },
    { label: 'Project Updates', icon: 'pi pi-briefcase', routerLink: '/projects' },
    { label: 'Leaves', icon: 'pi pi-calendar-times', routerLink: '/leaves' },
    { label: 'Technology Core Teams', icon: 'pi pi-users', routerLink: '/teams' }
  ];

  items: MenuItem[] = [];

  constructor(@Inject(PLATFORM_ID) private platformId: object) {
    this.items = this.buildMenuItems();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['collapsed'] || changes['mobileOpen']) {
      this.items = this.buildMenuItems();
    }
  }

  private buildMenuItems(): MenuItem[] {
    const showTooltip = this.collapsed && !this.mobileOpen;
    return this.baseItems.map((item) => ({
      label: item.label,
      icon: item.icon,
      routerLink: item.routerLink,
      tooltipOptions: {
        tooltipLabel: item.label,
        tooltipPosition: 'right',
        disabled: !showTooltip
      },
      command: () => this.onMenuItemClick()
    }));
  }

  onHamburgerClick(): void {
    const isMobile = isPlatformBrowser(this.platformId) && window.innerWidth <= 768;
    if (isMobile) {
      this.mobileOpen = !this.mobileOpen;
      this.mobileOpenChange.emit(this.mobileOpen);
      return;
    }

    this.collapsed = !this.collapsed;
    this.collapsedChange.emit(this.collapsed);
    this.items = this.buildMenuItems();
  }

  onMenuItemClick(): void {
    if (this.mobileOpen) {
      this.mobileOpen = false;
      this.mobileOpenChange.emit(false);
    }
  }

  onVisibleChange(value: boolean) {
    this.visibleChange.emit(value);
  }
}
