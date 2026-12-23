import React from 'react';

import { Input } from '../input';
import { NativeSelect } from '../native-select';
import { ColorPicker } from './index';

import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

describe('ColorPicker', () => {
  it('opens and closes the accessible popover', async () => {
    const user = userEvent.setup();
    render(
      <ColorPicker defaultValue="#ff0000">
        <ColorPicker.Trigger aria-label="Choose color">
          <ColorPicker.Swatch />
        </ColorPicker.Trigger>
        <ColorPicker.Portal>
          <ColorPicker.Content>
            <ColorPicker.Area />
            <ColorPicker.HueSlider />
            <ColorPicker.AlphaSlider />
            <ColorPicker.Format />
            <ColorPicker.Input />
          </ColorPicker.Content>
        </ColorPicker.Portal>
      </ColorPicker>,
    );

    const trigger = screen.getByRole('button', { name: 'Choose color' });
    await user.click(trigger);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toHaveValue('#ff0000');
    expect(screen.getAllByRole('slider')).toHaveLength(2);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('forwards positioning and focus props to the popover content', () => {
    const onOpenAutoFocus = vi.fn();
    render(
      <ColorPicker defaultOpen>
        <ColorPicker.Trigger aria-label="Choose color" />
        <ColorPicker.Portal>
          <ColorPicker.Content
            side="top"
            align="end"
            sideOffset={12}
            onOpenAutoFocus={onOpenAutoFocus}
          >
            Content
          </ColorPicker.Content>
        </ColorPicker.Portal>
      </ColorPicker>,
    );

    expect(onOpenAutoFocus).toHaveBeenCalled();
  });

  it('supports a custom portal container', () => {
    const portalContainer = document.createElement('div');

    render(
      <ColorPicker defaultOpen>
        <ColorPicker.Trigger aria-label="Choose color" />
        <ColorPicker.Portal container={portalContainer}>
          <ColorPicker.Content>Content</ColorPicker.Content>
        </ColorPicker.Portal>
      </ColorPicker>,
    );

    expect(within(portalContainer).getByRole('dialog')).toHaveTextContent('Content');
  });

  it('marks inline and portalled content disabled without a disabled attribute', () => {
    const { unmount } = render(
      <ColorPicker disabled>
        <ColorPicker.Content data-testid="inline-content">Content</ColorPicker.Content>
      </ColorPicker>,
    );

    expect(screen.getByTestId('inline-content')).toHaveAttribute('data-disabled', 'true');
    expect(screen.getByTestId('inline-content')).not.toHaveAttribute('disabled');

    unmount();
    render(
      <ColorPicker disabled defaultOpen>
        <ColorPicker.Trigger aria-label="Choose color" />
        <ColorPicker.Portal>
          <ColorPicker.Content data-testid="portalled-content">Content</ColorPicker.Content>
        </ColorPicker.Portal>
      </ColorPicker>,
    );

    expect(screen.getByTestId('portalled-content')).toHaveAttribute('data-disabled', 'true');
    expect(screen.getByTestId('portalled-content')).not.toHaveAttribute('disabled');
  });

  it('renders content inline when it is not wrapped in a portal', () => {
    render(
      <ColorPicker>
        <ColorPicker.Content data-testid="inline-content">
          <ColorPicker.Area data-testid="inline-area" />
        </ColorPicker.Content>
      </ColorPicker>,
    );

    expect(screen.getByTestId('inline-content')).toBeVisible();
    expect(screen.getByTestId('inline-area')).toBeVisible();
  });

  it('updates the value from sliders and format selection', () => {
    const onValueChange = vi.fn();
    render(
      <ColorPicker defaultOpen defaultValue="#ff0000" onValueChange={onValueChange}>
        <ColorPicker.Trigger aria-label="Choose color">
          <ColorPicker.Swatch />
        </ColorPicker.Trigger>
        <ColorPicker.Portal>
          <ColorPicker.Content>
            <ColorPicker.HueSlider />
            <ColorPicker.AlphaSlider />
            <ColorPicker.Format />
            <ColorPicker.Input />
          </ColorPicker.Content>
        </ColorPicker.Portal>
      </ColorPicker>,
    );

    fireEvent.change(screen.getAllByRole('slider')[0], { target: { value: '120' } });
    expect(onValueChange).toHaveBeenLastCalledWith('#00ff00');
    fireEvent.change(screen.getAllByRole('slider')[1], { target: { value: '50' } });
    expect(onValueChange).toHaveBeenLastCalledWith('#00ff0080');
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'rgb' } });
    expect(screen.getByRole('textbox')).toHaveValue('rgba(0, 255, 0, 0.5)');
  });

  it('submits the current color when a name is provided', () => {
    const { container } = render(
      <form data-testid="color-picker-form">
        <ColorPicker name="color" defaultOpen defaultValue="#ff0000">
          <ColorPicker.Trigger aria-label="Choose color" />
          <ColorPicker.Portal>
            <ColorPicker.Content>
              <ColorPicker.HueSlider />
            </ColorPicker.Content>
          </ColorPicker.Portal>
        </ColorPicker>
      </form>,
    );

    const hiddenInput = container.querySelector('input[type="hidden"][name="color"]');
    expect(hiddenInput).toHaveValue('#ff0000');

    fireEvent.change(screen.getByRole('slider'), { target: { value: '120' } });

    expect(hiddenInput).toHaveValue('#00ff00');
    expect(
      new FormData(screen.getByTestId('color-picker-form') as HTMLFormElement).get('color'),
    ).toBe('#00ff00');
  });

  it('provides default slider names and allows consumers to override them', () => {
    render(
      <ColorPicker defaultOpen>
        <ColorPicker.Trigger aria-label="Choose color" />
        <ColorPicker.Portal>
          <ColorPicker.Content>
            <ColorPicker.HueSlider />
            <ColorPicker.AlphaSlider />
            <ColorPicker.HueSlider aria-label="Saturation" />
          </ColorPicker.Content>
        </ColorPicker.Portal>
      </ColorPicker>,
    );

    expect(screen.getByRole('slider', { name: 'hue' })).toBeInTheDocument();
    expect(screen.getByRole('slider', { name: 'opacity' })).toBeInTheDocument();
    expect(screen.getByRole('slider', { name: 'Saturation' })).toBeInTheDocument();
  });

  it('preserves the alpha color variable when a custom style is provided', () => {
    render(
      <ColorPicker defaultOpen defaultValue="#ff0000">
        <ColorPicker.Trigger aria-label="Choose color" />
        <ColorPicker.Portal>
          <ColorPicker.Content>
            <ColorPicker.AlphaSlider
              style={
                {
                  opacity: 0.5,
                  '--ex-color-picker-color': 'rebeccapurple',
                } as React.CSSProperties
              }
            />
          </ColorPicker.Content>
        </ColorPicker.Portal>
      </ColorPicker>,
    );

    const alphaSlider = screen.getByRole('slider');
    expect(alphaSlider).toHaveStyle({ opacity: '0.5' });
    expect(alphaSlider).toHaveStyle('--ex-color-picker-color: rgb(255, 0, 0)');
  });

  it('lets callers render a custom format control', () => {
    render(
      <ColorPicker defaultOpen defaultValue="#ff0000">
        <ColorPicker.Trigger aria-label="Choose color" />
        <ColorPicker.Portal>
          <ColorPicker.Content>
            <ColorPicker.Format>
              {({ format, onChange }) => (
                <NativeSelect className="w-fit" data-testid="custom-format-root">
                  <NativeSelect.Field
                    aria-label="Custom color format"
                    value={format}
                    onChange={onChange}
                  >
                    <option value="hex">HEX</option>
                    <option value="rgb">RGB</option>
                    <option value="hsl">HSL</option>
                  </NativeSelect.Field>
                  <NativeSelect.Icon data-testid="custom-format-icon" />
                </NativeSelect>
              )}
            </ColorPicker.Format>
            <ColorPicker.Input />
          </ColorPicker.Content>
        </ColorPicker.Portal>
      </ColorPicker>,
    );

    expect(screen.getByTestId('custom-format-root')).toHaveClass('w-fit');
    expect(screen.getByTestId('custom-format-icon')).toBeInTheDocument();

    fireEvent.change(screen.getByRole('combobox', { name: 'Custom color format' }), {
      target: { value: 'rgb' },
    });

    expect(screen.getByRole('textbox')).toHaveValue('rgb(255, 0, 0)');
  });

  it('lets callers render a custom text input', () => {
    const onValueChange = vi.fn();
    render(
      <ColorPicker defaultOpen defaultValue="#ff0000" onValueChange={onValueChange}>
        <ColorPicker.Trigger aria-label="Choose color" />
        <ColorPicker.Portal>
          <ColorPicker.Content>
            <ColorPicker.Input>
              {({ value, onChange, onBlur, onKeyDown }) => (
                <Input className="custom-input" data-testid="custom-input-root">
                  <Input.Field
                    aria-label="Custom color value"
                    type="text"
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}
                    onKeyDown={onKeyDown}
                  />
                </Input>
              )}
            </ColorPicker.Input>
          </ColorPicker.Content>
        </ColorPicker.Portal>
      </ColorPicker>,
    );

    expect(screen.getByTestId('custom-input-root')).toHaveClass('custom-input');
    const input = screen.getByRole('textbox', { name: 'Custom color value' });
    expect(input).toHaveValue('#ff0000');

    fireEvent.change(input, { target: { value: '#123456' } });
    expect(onValueChange).toHaveBeenLastCalledWith('#123456');
    fireEvent.blur(input);
    expect(input).toHaveValue('#123456');
  });

  it('passes root disabled state to custom input and format renderers', () => {
    render(
      <ColorPicker defaultOpen disabled>
        <ColorPicker.Trigger aria-label="Choose color" />
        <ColorPicker.Portal>
          <ColorPicker.Content>
            <ColorPicker.Input>
              {({ value, disabled, onChange, onBlur, onKeyDown }) => (
                <input
                  aria-label="Custom color value"
                  type="text"
                  value={value}
                  disabled={disabled}
                  onChange={onChange}
                  onBlur={onBlur}
                  onKeyDown={onKeyDown}
                />
              )}
            </ColorPicker.Input>
            <ColorPicker.Format>
              {({ format, disabled, onChange }) => (
                <select
                  aria-label="Custom color format"
                  value={format}
                  disabled={disabled}
                  onChange={onChange}
                >
                  <option value="hex">HEX</option>
                  <option value="rgb">RGB</option>
                  <option value="hsl">HSL</option>
                </select>
              )}
            </ColorPicker.Format>
          </ColorPicker.Content>
        </ColorPicker.Portal>
      </ColorPicker>,
    );

    expect(screen.getByRole('textbox', { name: 'Custom color value' })).toBeDisabled();
    expect(screen.getByRole('combobox', { name: 'Custom color format' })).toBeDisabled();
  });

  it('accepts valid input and restores the value after invalid input', () => {
    const onValueChange = vi.fn();
    render(
      <ColorPicker defaultOpen defaultValue="#000000" onValueChange={onValueChange}>
        <ColorPicker.Trigger aria-label="Choose color" />
        <ColorPicker.Portal>
          <ColorPicker.Content>
            <ColorPicker.Input />
          </ColorPicker.Content>
        </ColorPicker.Portal>
      </ColorPicker>,
    );
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: '#123456' } });
    expect(onValueChange).toHaveBeenLastCalledWith('#123456');
    fireEvent.change(input, { target: { value: 'invalid' } });
    fireEvent.blur(input);
    expect(input).toHaveValue('#123456');
  });

  it('respects controlled values', () => {
    const onValueChange = vi.fn();
    const { rerender } = render(
      <ColorPicker defaultOpen value="#ff0000" onValueChange={onValueChange}>
        <ColorPicker.Trigger aria-label="Choose color" />
        <ColorPicker.Portal>
          <ColorPicker.Content>
            <ColorPicker.HueSlider />
            <ColorPicker.Format />
            <ColorPicker.Input />
          </ColorPicker.Content>
        </ColorPicker.Portal>
      </ColorPicker>,
    );
    const hue = screen.getByRole('slider');
    const trigger = screen.getByRole('button', { name: 'Choose color' });
    fireEvent.change(hue, { target: { value: '120' } });
    expect(onValueChange).toHaveBeenCalledWith('#00ff00');
    expect(hue).toHaveValue('0');
    rerender(
      <ColorPicker defaultOpen value="#00ff00" onValueChange={onValueChange}>
        <ColorPicker.Trigger aria-label="Choose color" />
        <ColorPicker.Portal>
          <ColorPicker.Content>
            <ColorPicker.HueSlider />
          </ColorPicker.Content>
        </ColorPicker.Portal>
      </ColorPicker>,
    );
    expect(hue).toHaveValue('120');
    expect(trigger).toBeEnabled();
  });

  it('disables built-in controls and form submission from the root', () => {
    render(
      <form data-testid="disabled-color-picker-form">
        <ColorPicker defaultOpen disabled name="color" defaultValue="#ff0000">
          <ColorPicker.Trigger aria-label="Choose color" />
          <ColorPicker.Portal>
            <ColorPicker.Content>
              <ColorPicker.HueSlider />
              <ColorPicker.AlphaSlider />
              <ColorPicker.Format />
              <ColorPicker.Input />
            </ColorPicker.Content>
          </ColorPicker.Portal>
        </ColorPicker>
      </form>,
    );

    expect(screen.getByRole('button', { name: 'Choose color' })).toBeDisabled();
    screen.getAllByRole('slider').forEach((slider) => expect(slider).toBeDisabled());
    expect(screen.getByRole('combobox')).toBeDisabled();
    expect(screen.getByRole('textbox')).toBeDisabled();
    expect(
      new FormData(screen.getByTestId('disabled-color-picker-form') as HTMLFormElement).get(
        'color',
      ),
    ).toBeNull();
  });

  it('supports polymorphic elements and forwards classes and props', () => {
    render(
      <ColorPicker defaultOpen defaultValue="#ff0000">
        <ColorPicker.Trigger aria-label="Choose color" />
        <ColorPicker.Portal>
          <ColorPicker.Content as="section" data-testid="content">
            <ColorPicker.Swatch data-testid="default-swatch" />
            <ColorPicker.Section as="section" data-testid="section">
              Color controls
            </ColorPicker.Section>
            <ColorPicker.Area
              as="section"
              className="custom-area"
              data-testid="custom-area"
              title="Color area"
            />
          </ColorPicker.Content>
        </ColorPicker.Portal>
      </ColorPicker>,
    );

    expect(screen.getByRole('button', { name: 'Choose color' })).toHaveClass(
      'ex-color-picker-trigger',
    );

    expect(screen.getByTestId('content').tagName).toBe('SECTION');
    expect(screen.getByTestId('default-swatch').tagName).toBe('DIV');
    expect(screen.getByTestId('default-swatch')).toHaveClass(
      'ex-color-swatch',
      'ex-color-picker-swatch',
    );
    expect(screen.getByTestId('default-swatch')).toHaveStyle({
      backgroundColor: 'rgb(255, 0, 0)',
    });
    expect(screen.getByTestId('section').tagName).toBe('SECTION');
    expect(screen.getByTestId('section')).toHaveClass('ex-color-picker-section');
    expect(screen.getByTestId('custom-area').tagName).toBe('SECTION');
    expect(screen.getByTestId('custom-area')).toHaveClass('ex-color-picker-area', 'custom-area');
    expect(screen.getByTestId('custom-area')).toHaveAttribute('title', 'Color area');
  });

  it('supports Radix asChild composition', () => {
    render(
      <ColorPicker defaultOpen>
        <ColorPicker.Trigger asChild>
          <button aria-label="Choose color">Open</button>
        </ColorPicker.Trigger>
        <ColorPicker.Portal>
          <ColorPicker.Content asChild>
            <section data-testid="slotted-content">
              <ColorPicker.Input />
            </section>
          </ColorPicker.Content>
        </ColorPicker.Portal>
      </ColorPicker>,
    );

    expect(screen.getByRole('button', { name: 'Choose color' })).toHaveClass(
      'ex-color-picker-trigger',
    );
    expect(screen.getByRole('dialog')).toBe(screen.getByTestId('slotted-content'));
  });
});
