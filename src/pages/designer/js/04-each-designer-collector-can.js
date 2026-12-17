/* Each designer/collector can have their own margin, set by admin (settings/margins) */
var MYMARGIN=null;
function applyMyMargin(){if(MYMARGIN!=null&&isFinite(MYMARGIN)&&typeof SETTINGS!=="undefined")SETTINGS.markup=Number(MYMARGIN)}
async function loadMyMargin(){try{const me=(Backend.user&&Backend.user.email||"").toLowerCase();if(!me)return;const d=await ciGetDoc("margins"),v=d&&d.map&&d.map[me];MYMARGIN=(v===""||v==null)?null:Number(v);applyMyMargin()}catch(e){}}
(function(){const l0=loadSettings;loadSettings=async function(){const x=await l0.apply(this,arguments);applyMyMargin();return x}})();
setInterval(()=>{const me=Backend.user&&Backend.user.email||"";if(me!==window._mmFor){window._mmFor=me;MYMARGIN=null;if(typeof SETTINGS!=="undefined"){try{const c=mem.get("settings_cache",{});SETTINGS.markup=c&&c.markup!=null?c.markup:20}catch(e){}}if(me)loadMyMargin()}},1500);
