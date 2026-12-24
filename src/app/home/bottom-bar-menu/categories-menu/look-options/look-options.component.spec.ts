import { TestBed } from '@angular/core/testing';
import { CATEGORY_COLORS, CATEGORY_ICONS } from '../../../items-list/category.model';
import { CategoryLook, LookOptionsComponent } from './look-options.component';

describe('LookOptionsComponent', () => {
  function open(look: CategoryLook) {
    const fixture = TestBed.createComponent(LookOptionsComponent);
    fixture.componentRef.setInput('look', look);
    fixture.detectChanges();
    return fixture.componentInstance;
  }

  it('changes the icon and the color separately', () => {
    const options = open({ icon: 'egg', color: '#fef08a' });
    options.pick({ icon: 'coffee' });
    expect(options.look()).toEqual({ icon: 'coffee', color: '#fef08a' });
    options.pick({ color: '#b08968' });
    options.pick({ icon: null });
    expect(options.look()).toEqual({ icon: null, color: '#b08968' });
  });

  it('also offers the current look when it is not one of the options', () => {
    const options = open({ icon: 'rocket', color: '#123456' });
    options.pick({ icon: 'egg', color: '#fef08a' });
    expect(options.icons()[0]).toBe('rocket');
    expect(options.icons()).toHaveLength(CATEGORY_ICONS.length);
    expect(options.colors()[0]).toBe('#123456');
    expect(options.colors()).toHaveLength(CATEGORY_COLORS.length);
  });
});
