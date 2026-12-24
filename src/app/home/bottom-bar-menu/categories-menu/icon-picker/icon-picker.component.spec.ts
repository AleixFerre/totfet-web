import { TestBed } from '@angular/core/testing';
import {
  DynamicDialogConfig,
  DynamicDialogRef,
} from '@openng/optimus-ui/dynamicdialog';
import { IconPickerComponent } from './icon-picker.component';

describe('IconPickerComponent', () => {
  let picker: IconPickerComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: DynamicDialogRef, useValue: {} },
        { provide: DynamicDialogConfig, useValue: { data: null } },
      ],
    });
    picker = TestBed.createComponent(IconPickerComponent).componentInstance;
  });

  it('offers the whole library until something is searched', () => {
    expect(picker.rows().flat().length).toBeGreaterThan(3000);
  });

  it('finds the icons whose name has every word, in any order', () => {
    picker.setSearch(' Dining bakery');
    expect(picker.rows()).toEqual([['bakery_dining']]);

    picker.setSearch('peix');
    expect(picker.rows()).toEqual([]);
  });
});
