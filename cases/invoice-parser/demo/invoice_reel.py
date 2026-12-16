from PIL import Image,ImageDraw,ImageFont
import math,io,struct
from pathlib import Path
W,H=1080,1920
N=780
out=Path('outputs');out.mkdir(exist_ok=True)
fonts={}
def font(n,b=False):
    key=(n,b)
    if key not in fonts: fonts[key]=ImageFont.truetype('C:/Windows/Fonts/'+('segoeuib.ttf' if b else 'segoeui.ttf'),n)
    return fonts[key]
def mix(a,b,t): return a+(b-a)*t
def ease(t): t=max(0,min(1,t));return t*t*(3-2*t)
def shade(c,k): return tuple(round(x*k) for x in c)
amber=(245,176,81);cream=(255,243,223);mint=(133,231,177)
bg=Image.new('RGB',(W,H))
d=ImageDraw.Draw(bg)
for y in range(H):
    q=1-abs(y-870)/1100
    d.line((0,y,W,y),fill=(int(13+14*q),int(17+13*q),int(23+11*q)))
labels=[
('ПОСТАВКА ПРИЕХАЛА','К ресторану привезли продукты'),
('ПЕРЕДАЧА НАКЛАДНОЙ','Сотрудник принимает товар и документы'),
('ОДИН СНИМОК','Сотрудник фотографирует накладную'),
('ПОЗИЦИИ И ЦЕНЫ','Система считывает данные с фото'),
('РАСХОЖДЕНИЕ В ЦЕНЕ','Сравнение с ценой из заявки'),
('ПОСТАВКА В СИСТЕМЕ','Документ и расхождение — на проверке')]
cuts=[0,4.3,8.2,12,16.6,21.3,26]
def render(t):
    im=bg.copy();d=ImageDraw.Draw(im)
    i=min(5,next((j for j in range(6) if t<cuts[j+1]),5))
    p=(t-cuts[i])/(cuts[i+1]-cuts[i])
    def txt(x,y,s,n,c=cream,b=False):d.text((x,y),s,font=font(n,b),fill=c)
    def panel(box,r,fill,outline=None):d.rounded_rectangle(box,r,fill=fill,outline=outline,width=2)
    txt(72,177,'APEXIDE  /  РЕСТОРАНЫ',30,amber,True)
    txt(72,254,labels[i][0],62,cream,True)
    txt(74,345,labels[i][1],34,(197,205,209))
    faces=[]
    scale=71 if i==0 else 92 if i<3 else 56
    scale*=1+.034*ease(p)
    tx,ty=((0,0) if i==0 else (1,1) if i<3 else (0,0))
    center=(540,1000 if i<3 else 775)
    def project(v):
        x,y,z=v;x-=tx;y-=ty
        return (center[0]+scale*.866*(x-y),center[1]+scale*(.45*(x+y)-z))
    def face(v,c,layer=0):
        faces.append((sum(x+y+.38*z for x,y,z in v)/len(v)+layer,[project(a) for a in v],c))
    def box(x,y,z,a,b,h,c,layer=0):
        X,Y,Z=x+a,y+b,z+h
        face([(X,y,z),(X,Y,z),(X,Y,Z),(X,y,Z)],shade(c,.72),layer)
        face([(x,Y,z),(X,Y,z),(X,Y,Z),(x,Y,Z)],shade(c,.86),layer)
        face([(x,y,Z),(X,y,Z),(X,Y,Z),(x,Y,Z)],c,layer)
    box(-4.3,-4.3,-.42,8.6,8.6,.42,(72,84,82),-30)
    box(-4.15,.45,0,8.3,3.7,.015,(54,64,71),-29)
    for x in range(-4,4):box(x,3.7,.02,.55,.07,.008,(230,195,124),-28)
    box(-3.45,-3.5,0,5.9,3.4,2.35,(200,151,102))
    box(-3.66,-3.72,2.34,6.33,3.8,.27,(65,82,78))
    box(-3.21,-3.35,2.59,2.15,1.3,.25,(86,103,97))
    for x in [-3.1,-1.5]:
        box(x,-.12,.62,1.28,.045,1.1,(255,198,115),.52)
        box(x+.61,-.071,.63,.055,.018,1.1,(102,78,62),.72)
    box(.14,-.11,0,1.28,.07,1.76,(45,60,61),.6)
    for q in range(8):box(-3.28+q*.72,-.27,1.91,.7,.62,.15,(194,87,61) if q%2==0 else (255,224,171),.65)
    for x,y in [(-3.35,.32),(2.85,-.42),(2.9,-2.1)]:
        box(x,y,0,.43,.43,.44,(157,100,72))
        box(x-.04,y-.04,.42,.52,.52,.51,(106,161,99))
    # The truck moves along the street before stopping by the loading bay.
    x=mix(-5.9,-.65,ease(p)) if i==0 else -.65
    y=2.18
    truck=(231,147,63)
    box(x,y,.19,3.15,1.16,.29,(48,53,56),.05)
    for wx in [x+.45,x+2.62]:
        for wy in [y+.04,y+1.04]:
            box(wx,wy,.03,.39,.17,.47,(27,30,34),.12)
    box(x,y,.42,2.18,1.14,1.3,(229,220,198))
    box(x+2.21,y,.42,.87,1.14,.9,truck)
    box(x+2.49,y,.96,.58,1.14,.32,truck,.04)
    box(x+2.52,y+1.145,.86,.43,.022,.37,(62,98,104),.5)
    box(x+3.085,y+.14,.57,.02,.26,.17,(255,228,156),.2)
    for xx,yy in [(2.65,.68),(3.14,.72),(2.94,1.2)]:
        box(xx,yy,0,.45,.39,.37,(183,120,64))
        box(xx+.16,yy,.37,.11,.39,.014,(244,199,121),.1)
    def person(x,y,c):
        for a in [0,.22]:box(x+a,y,0,.17,.27,.53,(53,65,72))
        box(x-.04,y-.02,.48,.43,.31,.51,c)
        box(x+.035,y+.015,.99,.28,.25,.29,(206,153,111))
        box(x+.025,y+.004,1.24,.3,.28,.1,shade(c,.75))
    if i>0:
        person(1.02,1.5,(81,135,121));person(2.03,.95,(149,111,67))
        u=ease(p)
        px,py=(mix(2.04,1.36,u),mix(1.22,1.5,u)) if i==1 else (1.35,1.5)
        box(px,py,.9,.45,.22,.025,(255,245,216),1.8)
        if i>1:box(1.34,1.53,.95+ease(p)*.22,.22,.39,.055,(24,36,44),2)
    for _,v,c in sorted(faces,key=lambda f:f[0]):d.polygon(v,fill=c)
    if i in (1,2):
        yy=int(1198-33*ease(p))
        panel((122,yy,958,yy+342),36,(25,32,38),(91,99,93))
        if i==1:
            panel((326,yy+30,750,yy+309),15,(251,237,210))
            txt(365,yy+60,'НАКЛАДНАЯ',36,(49,52,50),True)
            for j,L in enumerate((295,248,282)):
                d.rounded_rectangle((366,yy+135+j*36,366+L,yy+144+j*36),4,fill=(178,161,132))
            # Two hands hold opposite edges as the document moves toward the receiver.
            off=int(35*ease(p));d.rounded_rectangle((215+off,yy+196,382+off,yy+242),22,fill=(192,136,92))
            d.rounded_rectangle((713-off,yy+92,878-off,yy+138),22,fill=(220,164,115))
        else:
            panel((362,yy+22,716,yy+318),34,(12,18,23),amber)
            panel((385,yy+49,693,yy+244),14,(50,62,61))
            panel((434,yy+67,641,yy+227),10,(236,218,180))
            for j in range(4):d.line((458,yy+103+j*26,612,yy+103+j*26), fill=(150,132,104),width=3)
            d.ellipse((517,yy+256,560,yy+299),fill=cream)
            if .68<p<.77:
                flash=Image.new('RGB',(W,H),(255,246,219));im=Image.blend(im,flash,.32*math.sin(math.pi*(p-.68)/.09));d=ImageDraw.Draw(im)
    if i>=3:
        y=1030
        panel((70,y,1010,y+565),36,(24,32,39),(90,99,95))
        txt(110,y+33,'НАКЛАДНАЯ  № 1042',34,amber,True)
        if i<5:
            for x,s in [(110,'ТОВАР'),(439,'КОЛ-ВО'),(620,'ЦЕНА'),(820,'СУММА')]:txt(x,y+114,s,25,(166,179,177),True)
            for j,row in enumerate([('Томаты','10 кг','3,20 ₼','32,00 ₼'),('Сыр','5 кг','12,00 ₼','60,00 ₼'),('Зелень','4 пучка','1,50 ₼','6,00 ₼')]):
                if i==3 and p<j*.15:continue
                yy=y+166+74*j
                if i==4 and j==0:panel((95,yy-5,984,yy+54),12,(81,54,36))
                for x,s in zip((110,439,620,820),row):txt(x,yy,s,31,cream,j==0)
            note='В заявке 3,00 ₼/кг  →  +2,00 ₼ за 10 кг' if i==4 else 'Распознано 3 позиции  ·  Итого 98,00 ₼'
            panel((104,y+422,976,y+514),18,(78,53,35) if i==4 else (33,59,51))
            txt(128,y+444,note,32,amber if i==4 else mint,True)
        else:
            txt(113,y+128,'Накладная загружена',51,cream,True)
            txt(114,y+229,'3 позиции  ·  Итого 98,00 ₼',38,cream)
            txt(114,y+300,'Расхождение по цене  +2,00 ₼',35,amber)
            panel((108,y+416,550,y+501),40,(39,79,62))
            txt(141,y+438,'НА ПРОВЕРКУ',33,mint,True)
    if i>=3:txt(74,1651,'Демонстрация на условных данных',29,(168,181,183))
    for k in range(6):
        x=74+156*k;panel((x,1737,x+136,1745),4,(72,81,84))
        f=1 if k<i else p if k==i else 0
        if f>0:panel((x,1737,x+max(3,136*f),1745),4,amber)
    return im
def chunk(tag,data):return tag+struct.pack('<I',len(data))+data+(b'\0' if len(data)%2 else b'')
def li(tag,data):return chunk(b'LIST',tag+data)
def avi():
    path=out/'Apexide_Invoice_3D_RU.avi'
    with path.open('wb') as f:
        f.write(b'RIFF\0\0\0\0AVI ')
        av=struct.pack('<14I',33333,0,0,16,N,0,1,0,W,H,0,0,0,0)
        st=struct.pack('<4s4sIHH8I4h',b'vids',b'MJPG',0,0,0,0,1,30,0,N,0,0xffffffff,0,0,0,W,H)
        bm=struct.pack('<IiiHH4sIiiII',40,W,H,1,24,b'MJPG',W*H*3,0,0,0,0)
        f.write(li(b'hdrl',chunk(b'avih',av)+li(b'strl',chunk(b'strh',st)+chunk(b'strf',bm))))
        size=f.tell()+4;f.write(b'LIST\0\0\0\0movi');origin=f.tell()-4
        idx=[]
        for j in range(N):
            image=render(j/30);b=io.BytesIO();image.save(b,'JPEG',quality=77)
            data=b.getvalue();idx.append(struct.pack('<4sIII',b'00dc',16,f.tell()-origin,len(data)))
            f.write(chunk(b'00dc',data))
        end=f.tell();f.seek(size);f.write(struct.pack('<I',end-size-4));f.seek(end)
        f.write(chunk(b'idx1',b''.join(idx)));end=f.tell();f.seek(4);f.write(struct.pack('<I',end-8))
    render(3.6).save(out/'Apexide_Invoice_3D_Cover.jpg',quality=94)
if __name__=='__main__':avi()

