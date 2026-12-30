import json,glob,os
from PIL import Image
import numpy as np
from scipy import ndimage
R='/home/user/veru/'; A=R+'src/assets/'
os.makedirs(A+'cut',exist_ok=True)
T={ # id: slug,name,cat,price,old,badge,color hex,color name,stage bg,sizes,tags,zone,desc,detail(cx,cy,frac),lookcrop(y0,y1,x0,x1)
'1515372039744':('vestido-salar','Vestido Salar','Vestidos',189,0,'new','#F4F1EC','Blanco','#B9CBD6','dress',['Verano','Casual'],'Hombros descubiertos, cintura fruncida y falda corta con volante. Liviano para el calor de febrero.',(.5,.42,.42)),
'1539008835657':('vestido-garua','Vestido Garúa','Vestidos',235,0,'new','#A9BFD3','Celeste','#DCCBAE','dress',['Verano','Noche'],'Largo y cruzado, con abertura al frente y tiras que se amarran a la cintura. Se mueve con el viento.',(.5,.38,.42)),
'1572804013309':('vestido-cantuta','Vestido Cantuta','Vestidos',215,269,'sale','#C8102E','Rojo','#E9A94B','dress',['Casual','Fin de semana'],'Estampado menudo, falda amplia y cinturón ancho con hebilla. El rojo de la flor de la cantuta.',(.5,.42,.45)),
'1551803091':('vestido-jacaranda','Vestido Jacarandá','Vestidos',259,0,'','#3B2A7A','Violeta','#C9C2E4','dress',['Noche','Especial'],'Encaje de manga larga con aberturas en la cintura. Para la noche que ya tienes en agenda.',(.5,.42,.45)),
'1496747611176':('vestido-retama','Vestido Retama','Vestidos',199,0,'','#F4F1EC','Blanco','#E8B9A8','dress',['Verano','Fin de semana'],'Cruzado, de flores grandes sobre fondo claro. Cae suave y se abre al caminar.',(.36,.35,.42)),
'1502716119720':('vestido-amapola','Vestido Amapola','Vestidos',179,0,'','#C8102E','Rojo','#E7D3B4','dress',['Casual','Verano'],'Lunares blancos sobre rojo, falda asimétrica con vuelo. Imposible pasar desapercibida.',(.6,.4,.36)),
'1591047139829':('bomber-sillar','Bomber Sillar','Abrigos',229,0,'new','#B5654A','Terracota','#E3D2C4','layer',['Casual','Diario'],'Bomber ligera con cierre al frente y puños elásticos. Va con todo lo que ya tienes.',(.45,.45,.45)),
'1539533018447':('trench-malecon','Trench Malecón','Abrigos',289,0,'','#B98B57','Camel','#CFC8C0','layer',['Oficina','Diario'],'Solapa ancha y lazo a la cintura. La capa para caminar el malecón en agosto.',(.55,.33,.45)),
'1548624313':('casaca-inti','Casaca Inti','Abrigos',329,0,'new','#F2C20C','Amarillo','#4B4A57','layer',['Diario','Fin de semana'],'Acolchada, corta y de cuello alto. Amarillo sol para el cielo gris.',(.5,.62,.5)),
'1485462537746':('abrigo-bugambilia','Abrigo Bugambilia','Abrigos',349,0,'','#C99BA3','Rosa','#6A5D7B','layer',['Oficina','Noche'],'Largo a la rodilla, de corte recto y dos tonos de rosa. Abriga sin pesar.',(.52,.4,.35)),
'1485968579580':('abrigo-costanera','Abrigo Costanera','Abrigos',319,0,'','#1D2E40','Azul noche','#C4B7B0','layer',['Oficina','Diario'],'Cuadros discretos sobre azul noche, corte amplio y bolsillos profundos.',(.48,.5,.42)),
'1434389677669':('poncho-telar','Poncho Telar','Abrigos',165,219,'sale','#E8DFCF','Crudo','#A98467','layer',['Casual','Fin de semana'],'Tejido abierto con flecos en todo el borde. Una sola pieza y el look está hecho.',(.5,.6,.45)),
'1521572163474':('polo-brisa','Polo Brisa','Tops',79,0,'','#F4F1EC','Blanco','#8FA79A','top',['Diario','Casual'],'El polo blanco de cuello redondo que usas tres veces por semana. Algodón pima, corte recto.',(.5,.45,.5)),
'1564257631407':('blusa-neblina','Blusa Neblina','Tops',139,0,'','#F4F1EC','Blanco','#B7C48F','top',['Casual','Fin de semana'],'Camisa corta con flores bordadas y nudo al frente. Cada flor, en su lugar.',(.5,.45,.5)),
'1583496661160':('camisa-bruma','Camisa Bruma','Tops',119,159,'sale','#26242B','Negro','#E4B7B2','top',['Oficina','Diario'],'Rayas finas en blanco y negro, cuello clásico y manga larga. De la oficina a la cena.',(.5,.28,.45)),
'1469334031218':('top-marea','Top Marea','Tops',89,0,'new','#0E7C6B','Verde','#F0C64A','top',['Verano','Noche'],'Top de encaje verde con tiras finas. Para noches que empiezan en la playa.',(.52,.72,.4)),
'1598554747436':('blusa-arena','Blusa Arena','Tops',99,0,'','#F4F1EC','Blanco','#A9BBD0','top',['Oficina','Diario'],'Sin mangas, de cuello alto y hombro marcado. Fresca y seria a la vez.',(.45,.28,.45)),
'1594633312681':('pantalon-cauce','Pantalón Cauce','Pantalones',175,0,'','#C99BA3','Rosa','#DDE0D2','bottom',['Casual','Noche'],'Cintura elástica, bolsillos con tapa y puño al tobillo. Cómodo de verdad.',(.5,.28,.45)),
'1509631179647':('pantalon-litoral','Pantalón Litoral','Pantalones',159,0,'new','#26242B','Negro','#19B28C','bottom',['Noche','Especial'],'Palazo a rayas de tiro alto. Da un paso y se nota.',(.5,.68,.45)),
'1515886657613':('conjunto-solar','Conjunto Solar','Pantalones',245,0,'','#F2C20C','Amarillo','#8CC7D1','dress',['Casual','Fin de semana'],'Dos piezas: polera corta y jogger de algodón grueso. Se vende junto porque se usa junto.',(.5,.35,.42)),
'1582142306909':('falda-quebrada','Falda Quebrada','Faldas',149,0,'','#F4F1EC','Blanco','#93A7C4','bottom',['Verano','Diario'],'Tablas marcadas y tiro alto. Con zapatillas o con botas, funciona igual.',(.5,.6,.36)),
'1594223274512':('bolso-puna','Bolso Puna','Accesorios',259,0,'new','#0E7C6B','Verde','#E9DFD0','accessory',['Oficina','Especial'],'Asa corta, tapa frontal y broche dorado. Entra lo del día y sobra sitio.',(.55,.55,.5)),
}
CROP={'blusa-arena':(0,.52,0,.8),'camisa-bruma':(0,.5,0,1),'pantalon-litoral':(.2,1,0,1),'falda-quebrada':(.2,.8,.05,.8),'trench-malecon':(0,.72,0,1),'abrigo-bugambilia':(.1,.68,0,1)}
P=[]
for n,(i,t) in enumerate(T.items(),1):
    slug,name,cat,price,old,badge,hx,cn,stage,zone,tags,desc,(cx,cy,f)=t
    src=os.path.basename(glob.glob(A+f'img/{i}*.jpg')[0]); im=Image.open(A+'img/'+src).convert('RGB'); W,H=im.size
    w=int(min(W,H*.75)*max(f,.45)*1.15); h=int(w*4/3); x=int(min(max(0,cx*W-w/2),W-w)); y=int(min(max(0,cy*H-h/2),max(0,H-h)))
    im.crop((x,y,x+w,min(H,y+h))).save(A+f'img/det-{slug}.jpg',quality=88)
    c=Image.open(f'/tmp/cut/{i}.png'); a=np.asarray(c.getchannel('A')).astype(float); a=np.clip((a-70)/150*255,0,255)
    lab,k=ndimage.label(a>40); 
    if k>1:
        s=ndimage.sum(a>40,lab,range(1,k+1)); keep=np.isin(lab,[j+1 for j in range(k) if s[j]>.06*s.max()]); a=a*ndimage.binary_dilation(keep,iterations=2)
    c.putalpha(Image.fromarray(a.astype('uint8'))); c=c.crop(c.getchannel('A').getbbox()); c.save(A+f'cut/{slug}.webp',quality=86,method=6)
    if slug in CROP:
        y0,y1,x0,x1=CROP[slug]; w,h=c.size; l=c.crop((int(x0*w),int(y0*h),int(x1*w),int(y1*h))); l=l.crop(l.getchannel('A').getbbox()); l.save(A+f'cut/look-{slug}.webp',quality=86,method=6)
    P.append(dict(id=n,slug=slug,name=name,cat=cat,price=price,old=old,badge=badge or None,colors=[hx],colorName=cn,stage=stage,sizes=['Única'] if zone=='accessory' or slug=='poncho-telar' else ['XS','S','M','L'] if n%2 else ['S','M','L'],tags=tags,img=[src,f'det-{slug}.jpg'],cut=f'{slug}.webp',lookCut=f'look-{slug}.webp' if slug in CROP else f'{slug}.webp',desc=desc,zone=zone))
d=json.load(open(R+'src/data/products.json'));f=lambda i:[p['img'][0] for p in P if p['img'][0].startswith(i)][0]
d['categories']=[{'name':c,'img':f(i),'cut':s+'.webp'} for c,i,s in [('Vestidos','1572804','vestido-cantuta'),('Abrigos','1548624','casaca-inti'),('Tops','1469334','top-marea'),('Pantalones','1509631','pantalon-litoral'),('Faldas','1582142','falda-quebrada'),('Accesorios','1594223','bolso-puna')]]
d['products']=P; json.dump(d,open(R+'src/data/products.json','w'),ensure_ascii=False,indent=1)
S=Image.new('RGB',(11*130,4*180),'#ccc')
for n,p in enumerate(P):
    b=Image.new('RGB',(130,180),p['stage']);o=Image.open(A+'cut/'+p['lookCut']);o.thumbnail((124,174));b.paste(o,(3,3),o);S.paste(b,(n%11*130,n//11*180))
    o=Image.open(A+'img/'+p['img'][1]);o.thumbnail((126,174));S.paste(o,(n%11*130,(n//11+2)*180))
S.save('/tmp/shots/data.png')
