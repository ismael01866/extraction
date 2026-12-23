'use client';

import { useState } from 'react';

import { Button, ColorPicker } from 'extraction-ui';

export const ColorPickerControlledExample = () => {
  const [value, setValue] = useState('#6366f1');

  return (
    <ColorPicker value={value} onValueChange={setValue}>
      <ColorPicker.Trigger aria-label="Choose a color">
        <ColorPicker.Swatch />
      </ColorPicker.Trigger>
      <ColorPicker.Portal>
        <ColorPicker.Content>
          <ColorPicker.Section>
            <ColorPicker.Area />
            <ColorPicker.HueSlider />
            <ColorPicker.AlphaSlider />
            <ColorPicker.Format />
            <ColorPicker.Input />
          </ColorPicker.Section>
        </ColorPicker.Content>
      </ColorPicker.Portal>
    </ColorPicker>
  );
};

export const ColorPickerUncontrolledExample = () => {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();

        const formData = new FormData(event.currentTarget);
        console.log(formData.get('color'));
      }}
    >
      <ColorPicker defaultValue="#6366f1" name="color">
        <ColorPicker.Trigger aria-label="Choose a color">
          <ColorPicker.Swatch />
        </ColorPicker.Trigger>
        <ColorPicker.Portal>
          <ColorPicker.Content>
            <ColorPicker.Section>
              <ColorPicker.Area />
              <ColorPicker.HueSlider />
              <ColorPicker.AlphaSlider />
              <ColorPicker.Format />
              <ColorPicker.Input />
            </ColorPicker.Section>
          </ColorPicker.Content>
        </ColorPicker.Portal>
      </ColorPicker>
      <Button type="submit" className="palette-neutral variant-surface button-sm mt-3 w-full">
        Submit
      </Button>
    </form>
  );
};
