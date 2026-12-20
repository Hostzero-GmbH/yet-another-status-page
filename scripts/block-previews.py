"""Draws the simplified block previews shown in the page editor's block picker (480x320 SVG)."""
import sys, os
out = sys.argv[1]
BG, CARD, LINE, DARK, MID, SOFT = '#f4f5f7', '#ffffff', '#e2e5ea', '#3a4150', '#aab1bd', '#d5d9e0'
GREEN, AMBER, ORANGE, RED, BLUE = '#20ac6b', '#f59e0b', '#f97316', '#dc2626', '#3b82f6'

def card(x, y, w, h): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" fill="{CARD}" stroke="{LINE}"/>'
def bar(x, y, w, h=8, c=MID): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{h/2}" fill="{c}"/>'
def dot(x, y, r, c): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>'
def pill(x, y, w, c, h=18): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{h/2}" fill="{c}" fill-opacity=".16"/>' + bar(x + 10, y + h/2 - 3, w - 20, 6, c)
def vline(x, y1, y2): return f'<rect x="{x-1}" y="{y1}" width="2" height="{y2-y1}" fill="{LINE}"/>'
def heading(x, y, w=150): return bar(x, y, w, 12, DARK)

def timeline(x, y, colors, gap=44):
    s = ''
    for i, c in enumerate(colors):
        cy = y + i * gap
        if i < len(colors) - 1: s += vline(x, cy + 10, cy + gap - 10)
        s += dot(x, cy, 10, c) + bar(x + 24, cy - 9, 90, 8, c) + bar(x + 124, cy - 8, 60, 6, SOFT) + bar(x + 24, cy + 6, 250 - i * 40, 7)
    return s

def services():
    s = ''
    for gy, rows in ((28, [GREEN, GREEN, AMBER]), (184, [GREEN, GREEN])):
        h = 40 + len(rows) * 30
        s += card(40, gy, 400, h) + bar(60, gy + 16, 120, 10, DARK) + dot(418, gy + 21, 5, AMBER if AMBER in rows else GREEN)
        s += f'<rect x="40" y="{gy+40}" width="400" height="1" fill="{LINE}"/>'
        for i, c in enumerate(rows):
            ry = gy + 58 + i * 30
            s += bar(60, ry - 4, 110 + (i * 37) % 60, 8) + bar(340, ry - 3, 58, 6, c) + dot(418, ry, 5, c)
    return s

def maint_card(y):
    return card(40, y, 400, 84) + dot(72, y + 30, 14, '#dbe8fd') + dot(72, y + 30, 5, BLUE) + bar(98, y + 20, 170, 10, DARK) + bar(98, y + 40, 120, 7) + bar(98, y + 56, 60, 14, SOFT) + bar(164, y + 56, 76, 14, SOFT) + pill(350, y + 18, 72, BLUE)

previews = {
  'statusBanner': f'<rect x="40" y="124" width="400" height="72" rx="10" fill="{GREEN}"/>' + dot(78, 160, 13, '#ffffff') + f'<path d="M72 160l4.5 4.5 8-9" fill="none" stroke="{GREEN}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' + bar(104, 154, 220, 12, '#ffffff'),
  'services': services(),
  'legend': ''.join(dot(58 + i * 80, 160, 7, c) + bar(72 + i * 80, 156, 46, 8) for i, c in enumerate([GREEN, AMBER, ORANGE, RED, BLUE])),
  'maintenances': heading(40, 34, 190) + maint_card(64) + maint_card(164),
  'incidentHistory': heading(40, 28, 140) + bar(40, 58, 110, 9) + card(40, 80, 400, 172) + bar(60, 100, 180, 10, DARK) + pill(350, 96, 72, GREEN) + f'<rect x="40" y="126" width="400" height="1" fill="{LINE}"/>' + timeline(72, 154, [GREEN, BLUE, RED], 34) + bar(40, 276, 110, 9) + bar(40, 294, 160, 7, SOFT),
  'richText': heading(60, 60, 220) + ''.join(bar(60, 96 + i * 22, w) for i, w in enumerate([360, 340, 352, 210])) + ''.join(bar(60, 204 + i * 22, w) for i, w in enumerate([348, 360, 150])),
  'subscribe': card(70, 84, 340, 152) + bar(170, 112, 140, 12, DARK) + bar(130, 140, 220, 8) + bar(160, 158, 160, 8) + f'<rect x="180" y="186" width="120" height="30" rx="7" fill="{DARK}"/>' + bar(206, 198, 68, 6, '#ffffff'),
  'backLink': f'<path d="M66 160h-22m0 0l9-9m-9 9l9 9" fill="none" stroke="{MID}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' + bar(78, 155, 110, 10) + f'<rect x="336" y="144" width="104" height="32" rx="7" fill="{CARD}" stroke="{LINE}"/>' + bar(356, 157, 64, 6),
  'incidentSummary': card(40, 90, 400, 140) + bar(62, 114, 220, 14, DARK) + bar(62, 142, 180, 8) + pill(346, 112, 76, AMBER) + bar(62, 186, 56, 8) + bar(126, 181, 70, 18, SOFT) + bar(204, 181, 86, 18, SOFT),
  'incidentUpdates': heading(40, 40, 90) + card(40, 70, 400, 210) + timeline(74, 108, [GREEN, BLUE, AMBER, RED]),
  'maintenanceSummary': card(40, 70, 400, 180) + dot(84, 114, 22, '#dbe8fd') + dot(84, 114, 8, BLUE) + bar(122, 96, 190, 14, DARK) + bar(122, 124, 150, 8) + pill(346, 94, 76, BLUE) + bar(122, 158, 280, 7) + bar(122, 174, 240, 7) + bar(122, 212, 56, 8) + bar(186, 207, 70, 18, SOFT) + bar(264, 207, 86, 18, SOFT),
  'maintenanceUpdates': heading(40, 56, 90) + card(40, 86, 400, 166) + timeline(74, 124, [GREEN, AMBER, BLUE]),
  'historyWeek': heading(40, 30, 170) + f'<rect x="40" y="58" width="400" height="38" rx="8" fill="{CARD}" stroke="{LINE}"/>' + f'<path d="M62 71l-6 6 6 6M418 71l6 6-6 6" fill="none" stroke="{MID}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>' + bar(170, 73, 140, 8, DARK) + ''.join(bar(40, 120 + i * 62, 120, 9, DARK) + (card(40, 138 + i * 62, 400, 34) + dot(60, 155 + i * 62, 5, c) + bar(74, 151 + i * 62, 190, 8) + pill(356, 146 + i * 62, 66, c) if c else bar(40, 142 + i * 62, 150, 7, SOFT)) for i, c in enumerate([GREEN, None, AMBER])),
}

for name, body in previews.items():
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 320" width="480" height="320"><rect width="480" height="320" fill="{BG}"/>{body}</svg>\n'
    open(os.path.join(out, name + '.svg'), 'w').write(svg)
print(len(previews), 'previews')
