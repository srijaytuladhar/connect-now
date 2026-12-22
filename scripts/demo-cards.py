"""Draws the sample office cards used by the demo users (needs Pillow).

Run from the project folder: python scripts/demo-cards.py
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

SIZE = (1050, 600)  # 3.5 x 2 inches at 300 dpi
OUT = Path('assets/cards')

PEOPLE = {
    'srijay': ('Srijay Tuladhar', 'Senior Software Engineer', 'Fonepay',
               'srijay@demo.test', '+977 9800000001', '#1E3A8A'),
    'kumar': ('Kumar Tamang', 'Finance Manager', 'Possible Health',
              'kumar@demo.test', '+977 9800000002', '#065F46'),
}


def font(size, bold=False):
    for name in (('segoeuib.ttf', 'arialbd.ttf') if bold else ('segoeui.ttf', 'arial.ttf')):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default(size)


def front(name, title, company, email, phone, colour):
    card = Image.new('RGB', SIZE, '#FFFFFF')
    draw = ImageDraw.Draw(card)
    draw.rectangle((0, 0, 28, SIZE[1]), fill=colour)
    draw.text((90, 70), company, font=font(52, bold=True), fill=colour)
    draw.text((90, 230), name, font=font(68, bold=True), fill='#161A36')
    draw.text((90, 320), title, font=font(36), fill='#5C6184')
    draw.text((90, 440), email, font=font(34), fill='#161A36')
    draw.text((90, 495), phone, font=font(34), fill='#161A36')
    draw.text((960, 545), 'Sample', font=font(24), fill='#9CA0BC', anchor='ra')
    return card


def back(company, colour):
    card = Image.new('RGB', SIZE, colour)
    draw = ImageDraw.Draw(card)
    draw.text((525, 280), company, font=font(92, bold=True), fill='#FFFFFF', anchor='mm')
    draw.line((405, 375, 645, 375), fill='#FFFFFF', width=4)
    draw.text((525, 540), 'Sample card', font=font(26), fill='#FFFFFF', anchor='mm')
    return card


OUT.mkdir(parents=True, exist_ok=True)
for key, person in PEOPLE.items():
    front(*person).save(OUT / f'{key}-front.png', optimize=True)
    back(person[2], person[5]).save(OUT / f'{key}-back.png', optimize=True)
    print(f'Wrote {key} front and back')
