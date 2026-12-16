from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib import colors
from reportlab.lib.units import mm
from pathlib import Path

out = Path.cwd() / 'Apexide_Test_Invoice_NOT_FOR_PAYMENT.pdf'
font_path = Path(r'C:\Windows\Fonts\arial.ttf')
font_bold = Path(r'C:\Windows\Fonts\arialbd.ttf')
pdfmetrics.registerFont(TTFont('Arial', str(font_path)))
pdfmetrics.registerFont(TTFont('Arial-Bold', str(font_bold)))
page_w, page_h = A4
c = canvas.Canvas(str(out), pagesize=A4)
c.setTitle('Demo invoice - not for payment')
# Header
c.setFillColor(colors.HexColor('#111827'))
c.setFont('Arial-Bold', 22)
c.drawString(22*mm, page_h-28*mm, 'SAMPLE INVOICE')
c.setFillColor(colors.HexColor('#b91c1c'))
c.setFont('Arial-Bold', 14)
c.drawRightString(page_w-22*mm, page_h-27*mm, 'NOT FOR PAYMENT')
c.setStrokeColor(colors.HexColor('#d1d5db'))
c.line(22*mm, page_h-35*mm, page_w-22*mm, page_h-35*mm)
# Seller and buyer
c.setFillColor(colors.HexColor('#111827'))
c.setFont('Arial-Bold', 10)
c.drawString(22*mm, page_h-49*mm, 'SUPPLIER')
c.drawString(112*mm, page_h-49*mm, 'BILL TO')
c.setFont('Arial-Bold', 12)
c.drawString(22*mm, page_h-57*mm, 'DEMO SUPPLIER LLC')
c.drawString(112*mm, page_h-57*mm, 'Apexide Technologies (TEST)')
c.setFont('Arial', 9)
c.setFillColor(colors.HexColor('#4b5563'))
c.drawString(22*mm, page_h-64*mm, 'Test address only')
c.drawString(22*mm, page_h-70*mm, 'Baku, Azerbaijan')
c.drawString(112*mm, page_h-64*mm, 'Test record; no payment due')
# Invoice details box
top = page_h-91*mm
c.setFillColor(colors.HexColor('#f3f4f6'))
c.roundRect(22*mm, top-25*mm, page_w-44*mm, 25*mm, 3*mm, fill=1, stroke=0)
c.setFillColor(colors.HexColor('#374151'))
c.setFont('Arial-Bold', 9)
c.drawString(28*mm, top-8*mm, 'INVOICE NUMBER')
c.drawString(91*mm, top-8*mm, 'DATE')
c.drawString(142*mm, top-8*mm, 'CURRENCY')
c.setFillColor(colors.HexColor('#111827'))
c.setFont('Arial', 11)
c.drawString(28*mm, top-18*mm, 'DEMO-INV-2026-001')
c.drawString(91*mm, top-18*mm, '2026-11-22')
c.drawString(142*mm, top-18*mm, 'AZN')
# Table
x0, x1, x2, x3 = 22*mm, 122*mm, 148*mm, page_w-22*mm
y = top-43*mm
c.setFillColor(colors.HexColor('#111827'))
c.rect(x0, y-9*mm, x3-x0, 9*mm, fill=1, stroke=0)
c.setFillColor(colors.white)
c.setFont('Arial-Bold', 9)
c.drawString(x0+4*mm, y-6*mm, 'DESCRIPTION')
c.drawRightString(x2-4*mm, y-6*mm, 'QTY')
c.drawRightString(x3-4*mm, y-6*mm, 'AMOUNT')
y -= 9*mm
c.setFillColor(colors.HexColor('#111827'))
c.setFont('Arial', 10)
c.drawString(x0+4*mm, y-8*mm, 'Automation setup demo (test item)')
c.drawRightString(x2-4*mm, y-8*mm, '1')
c.drawRightString(x3-4*mm, y-8*mm, '125.50 AZN')
c.setStrokeColor(colors.HexColor('#e5e7eb'))
c.line(x0, y-13*mm, x3, y-13*mm)
# Total
c.setFillColor(colors.HexColor('#111827'))
c.setFont('Arial-Bold', 11)
c.drawRightString(x3-45*mm, y-29*mm, 'TOTAL')
c.setFillColor(colors.HexColor('#0f766e'))
c.setFont('Arial-Bold', 16)
c.drawRightString(x3-4*mm, y-30*mm, '125.50 AZN')
# prominent notice and footer
c.setFillColor(colors.HexColor('#fef2f2'))
c.roundRect(22*mm, 42*mm, page_w-44*mm, 20*mm, 3*mm, fill=1, stroke=0)
c.setFillColor(colors.HexColor('#991b1b'))
c.setFont('Arial-Bold', 12)
c.drawCentredString(page_w/2, 54*mm, 'DEMO DOCUMENT - NOT A REAL INVOICE')
c.setFont('Arial', 9)
c.drawCentredString(page_w/2, 48*mm, 'For workflow testing only. Do not pay or submit to accounting.')
c.setFillColor(colors.HexColor('#6b7280'))
c.setFont('Arial', 8)
c.drawCentredString(page_w/2, 24*mm, 'All supplier and transaction details on this page are fictional test data.')
c.save()
print(out)
