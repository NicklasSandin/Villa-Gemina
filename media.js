// Photograph attribution includes creator, original file, license and resizing disclosure.
export function photoCredit(photo,lang='en'){
 const labels={en:['Photo','resized / cropped for display'],es:['Foto','redimensionada / recortada para mostrar'],sv:['Foto','storleksanpassad / beskuren vid visning']};
 const l=labels[lang]||labels.en;const wrap=document.createElement('span');const source=document.createElement('a');source.href=photo.source;source.textContent=photo.author;source.title=photo.title;source.rel='noopener';source.target='_blank';wrap.append(l[0]+': ',source,' · ');
 if(photo.licenseUrl){const license=document.createElement('a');license.href=photo.licenseUrl;license.textContent=photo.license;license.target='_blank';license.rel='noopener';wrap.append(license);}else wrap.append(photo.license);
 wrap.append(' · '+l[1]);return wrap;
}
