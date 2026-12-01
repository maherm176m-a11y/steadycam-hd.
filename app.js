const $ = id => document.getElementById(id);
const video = $('preview');
let stream = null, recorder = null, chunks = [], recording = false, objectUrl = null;

function say(text){ $('message').textContent = text; }
function stopStream(){
  if(stream){ stream.getTracks().forEach(t=>t.stop()); stream=null; }
}
function bestMime(){
  const types=['video/mp4;codecs=avc1.42E01E','video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'];
  return types.find(t=>window.MediaRecorder && MediaRecorder.isTypeSupported(t)) || '';
}
async function startCamera(){
  stopStream();
  const h = Number($('quality').value)===1080?1080:720;
  const fps = Number($('fps').value);
  const facingMode = $('facing').value;
  const constraints={audio:true,video:{
    facingMode:{ideal:facingMode},
    width:{ideal:h===1080?1920:1280},
    height:{ideal:h},
    frameRate:{ideal:fps,max:fps}
  }};
  try{
    stream=await navigator.mediaDevices.getUserMedia(constraints);
    video.srcObject=stream; video.style.display='block'; $('placeholder').style.display='none';
    $('record').disabled=false; $('switch').disabled=false; $('state').textContent='CAMERA ON';
    const track=stream.getVideoTracks()[0], settings=track.getSettings();
    $('actualRes').textContent=(settings.width||'?')+'×'+(settings.height||'?');
    $('actualFps').textContent=(settings.frameRate||'?')+' FPS';
    const caps=track.getCapabilities?track.getCapabilities():{};
    const hasImageStab=Object.prototype.hasOwnProperty.call(caps,'imageStabilizationMode');
    $('stabNote').querySelector('b').textContent=hasImageStab?'Stabilizer: capability terdeteksi':'Stabilizer: EIS tidak diekspos browser';
    $('stabNote').querySelector('small').textContent=hasImageStab
      ?'Browser melaporkan kemampuan stabilisasi; penerapan aktual perlu diuji pada perangkat.'
      :'Browser ini tidak memberi kontrol EIS yang dapat dipastikan. Gyro horizon hanya panduan, bukan stabilisasi video.';
    say('Kamera aktif. Resolusi dan FPS aktual ditampilkan di atas; perangkat boleh memilih nilai lebih rendah dari target.');
  }catch(e){
    $('state').textContent='CAMERA ERROR';
    say('Kamera gagal dibuka: '+e.message+'. Pastikan halaman memakai HTTPS dan izin kamera/mikrofon diberikan.');
  }
}
$('start').addEventListener('click',startCamera);
$('switch').addEventListener('click',async()=>{
  $('facing').value=$('facing').value==='environment'?'user':'environment';
  await startCamera();
});
$('quality').addEventListener('change',()=>{if(stream)startCamera();});
$('fps').addEventListener('change',()=>{if(stream)startCamera();});
$('facing').addEventListener('change',()=>{if(stream)startCamera();});

$('gridToggle').addEventListener('change',e=>$('grid').style.display=e.target.checked?'block':'none');
$('grid').style.display='block';
$('gyroToggle').addEventListener('change',e=>{
  if(!e.target.checked){$('horizon').style.display='none';$('roll').textContent='OFF';}
});
function orientation(e){
  if(!$('gyroToggle').checked)return;
  if(typeof e.gamma!=='number')return;
  const roll=Math.max(-45,Math.min(45,e.gamma));
  $('horizon').style.display='block';
  $('horizon').style.transform=`rotate(${roll}deg)`;
  $('roll').textContent=Math.round(roll)+'°';
}
window.addEventListener('deviceorientation',orientation);

$('record').addEventListener('click',()=>{
  if(!stream)return;
  if(recording){recorder.stop();return;}
  const mime=bestMime();
  try{
    recorder=new MediaRecorder(stream,mime?{mimeType:mime}:{});
    chunks=[];
    recorder.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data);};
    recorder.onstop=()=>{
      const type=recorder.mimeType||'video/webm';
      const blob=new Blob(chunks,{type});
      if(objectUrl)URL.revokeObjectURL(objectUrl);
      objectUrl=URL.createObjectURL(blob);
      const ext=type.includes('mp4')?'mp4':'webm';
      const a=document.createElement('a');a.href=objectUrl;a.download=`SteadyCam_${Date.now()}.${ext}`;
      document.body.appendChild(a);a.click();a.remove();
      recording=false;$('record').textContent='● Rekam';$('record').classList.remove('recording');
      $('recTag').classList.remove('show');$('state').textContent='CAMERA ON';
      say('Rekaman selesai. Jika unduhan tidak otomatis muncul, periksa folder Download.');
    };
    recorder.start(500);recording=true;
    $('record').textContent='■ Stop';$('record').classList.add('recording');
    $('recTag').classList.add('show');$('state').textContent='RECORDING';
    say('Sedang merekam. Jangan tutup aplikasi sampai menekan Stop.');
  }catch(e){say('Perekaman gagal: '+e.message);}
});

if('serviceWorker' in navigator && location.protocol.startsWith('http')){
  window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
}
window.addEventListener('pagehide',stopStream);
