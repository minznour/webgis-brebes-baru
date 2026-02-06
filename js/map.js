/* =========================
   STATE
========================= */
var bencanaAktif = "banjir";
var boundsJateng = [[-8.9,108.0],[-5.4,111.9]];

/* =========================
   MAP
========================= */
var map = L.map('map',{
    zoomControl:true,
    minZoom:7,
    maxZoom:28,
    maxBounds: boundsJateng,
    maxBoundsViscosity:1.0
}).fitBounds(boundsJateng);

/* BASEMAP */
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
    attribution:'© OpenStreetMap'
}).addTo(map);

/* =========================
   TOGGLE PANEL (WAJIB DI LUAR HTML)
========================= */
function toggleResiko(el){
    var box = el.closest('.resiko-box');
    box.classList.toggle('minimize');
}

/* =========================
   CONTROL RESIKO
========================= */
var resikoControl = L.control({ position:'topleft' });

resikoControl.onAdd = function(){
    var div = L.DomUtil.create('div','leaflet-control resiko-box');

    div.innerHTML = `
        <div class="resiko-header" onclick="toggleResiko(this)">
            Resiko Kebencanaan
        </div>

        <select id="pilihBencana">
            <option value="banjir">Banjir</option>
            <option value="longsor">Longsor</option>
            <option value="gempa">Gempa</option>
            <option value="kekeringan">Kekeringan</option>
            <option value="abrasi">Abrasi</option>
            <option value="beliung">Beliung</option>
            <option value="erupsi">Erupsi</option>
            <option value="kebakaran">Kebakaran</option>
        </select>

        <div class="resiko-content">
            <div><span class="dot rendah"></span> Level 1 – Rendah</div>
            <div><span class="dot sedang"></span> Level 2 – Sedang</div>
            <div><span class="dot tinggi"></span> Level 3 – Tinggi</div>
        </div>
    `;
    

    L.DomEvent.disableClickPropagation(div);
    return div;
};

resikoControl.addTo(map);

/* =========================
   JUDUL
========================= */
var judulControl = L.control({ position:'topright' });

judulControl.onAdd = function(){
    var div = L.DomUtil.create('div','judul-webgis');
    div.innerHTML = "Denah Daerah Rawan Bencana Brebes";
    return div;
};

judulControl.addTo(map);

/* =========================
   POPUP
========================= */
function pop_Kecamatan(feature, layer){
    var p = feature.properties;

    var html =
    "<b>"+p.NAME_3+"</b><br>"+
    "Banjir : "+p.banjir+"<br>"+
    "Longsor : "+p.longsor+"<br>"+
    "Gempa : "+p.gempa+"<br>"+
    "Kekeringan : "+p.kekeringan+"<br>"+
    "Abrasi : "+p.abrasi+"<br>"+
    "Beliung : "+p.beliung+"<br>"+
    "Erupsi : "+p.erupsi+"<br>"+
    "Kebakaran : "+p.kebakaran;

    layer.bindPopup(html);
}

/* =========================
   STYLE WARNA
========================= */
function style_Kecamatan(feature){

    var nilai = feature.properties[bencanaAktif];

    var warna = 'rgba(0,255,25,1)';
    var level = 1;

    if(nilai >= 2){
        warna = 'rgba(255,242,0,1)';
        level = 2;
    }
    if(nilai >= 3){
        warna = 'rgba(255,0,0,1)';
        level = 3;
    }

    return {
        color:'#333',
        weight:1,
        fillOpacity:1,
        fillColor:warna,
        className:'level-'+level
    };
}

/* =========================
   LAYER GEOJSON
========================= */
var layer_Kecamatan = L.geoJson(json_Kecamatan_Brebesshp_1,{
    onEachFeature: pop_Kecamatan,
    style: style_Kecamatan
}).addTo(map);
/* =========================
   LABEL NAMA KECAMATAN
========================= */
layer_Kecamatan.eachLayer(function(layer){

    var nama = layer.feature.properties.NAME_3;

    layer.bindTooltip(
        "<div class='label-kecamatan'>"+nama+"</div>",
        {
            permanent:true,
            direction:"center",
            className:"label-kecamatan-text"
        }
    );

});

/* =========================
   DROPDOWN EVENT
========================= */
setTimeout(function(){

    var select = document.getElementById("pilihBencana");

    if(select){
        select.addEventListener("change",function(){

            bencanaAktif = this.value;

            layer_Kecamatan.eachLayer(function(l){
                l.setStyle(style_Kecamatan(l.feature));
            });

        });
    }

},100);
