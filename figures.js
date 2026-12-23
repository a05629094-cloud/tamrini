/* تمريني — رسومات التمارين: مجسم بلا وش، SVG + CSS animations */
const FIG = {
  /* كل تمرين: الوضعية + الحركة */
  march:{p:'stand',a:'march'}, arm_circles:{p:'stand',a:'arms-up'}, hip_circles:{p:'stand',a:'hold'},
  cat_cow:{p:'quad',a:'catcow'}, half_squat:{p:'stand',a:'squat'}, inchworm:{p:'stand',a:'inchworm'},
  wall_pushup:{p:'stand',a:'pushup'}, knee_pushup:{p:'plank',a:'pushup'}, pushup:{p:'plank',a:'pushup'},
  wide_pushup:{p:'plank',a:'pushup'}, slow_pushup:{p:'plank',a:'pushup'},
  superman:{p:'lie',a:'superman'}, bird_dog:{p:'quad',a:'birddog'}, swimmers:{p:'lie',a:'swimmers'},
  snow_angel:{p:'lie',a:'swimmers'},
  pike_pushup:{p:'pike',a:'pushup'}, plank_taps:{p:'plank',a:'taps'}, prone_y:{p:'lie',a:'superman'},
  diamond_knee:{p:'plank',a:'pushup'}, close_wall:{p:'stand',a:'pushup'},
  plank:{p:'plank',a:'hold'}, side_plank:{p:'side',a:'hold'}, dead_bug:{p:'lie',a:'deadbug'},
  leg_raise:{p:'lie',a:'legraise'}, bicycle:{p:'lie',a:'bicycle'}, hollow:{p:'lie',a:'hold'},
  crunch:{p:'lie',a:'crunch'}, mountain_climber:{p:'plank',a:'climber'},
  squat:{p:'stand',a:'squat'}, reverse_lunge:{p:'stand',a:'lunge'}, glute_bridge:{p:'lie',a:'bridge'},
  glute_bridge_1:{p:'lie',a:'bridge'}, wall_sit:{p:'sit',a:'hold'}, calf_raise:{p:'stand',a:'calf'},
  squat_hold:{p:'sit',a:'hold'}, donkey_kick:{p:'quad',a:'kick'},
  jacks:{p:'stand',a:'jack'}, high_knees:{p:'stand',a:'march'}, step_burpee:{p:'stand',a:'burpee'},
  bear_crawl:{p:'quad',a:'crawl'},
  chest_stretch:{p:'stand',a:'stretch-arm'}, quad_stretch:{p:'stand',a:'stretch-leg'},
  calf_stretch:{p:'stand',a:'stretch-leg'}, child_pose:{p:'kneel',a:'hold'},
  shoulder_stretch:{p:'stand',a:'stretch-arm'}, breath:{p:'stand',a:'breathe'}
};

function figSVG(id, cls) {
  const f = FIG[id] || { p: 'stand', a: 'hold' };
  const VB = {
    stand:'24 -22 52 146', plank:'-14 40 124 74', lie:'-14 53 124 68',
    quad:'-11 25 116 78', side:'-16 48 124 73', sit:'24 0 62 116',
    pike:'-2 12 102 114', kneel:'20 9 86 90'
  };
  const vb = VB[f.p] || VB.stand;
  const k = 'fig ' + (cls || '');
  const L = (x1,y1,x2,y2,c) => '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" class="' + c + '"/>';
  return '<svg class="' + k + ' pose-' + f.p + ' anim-' + f.a + '" viewBox="' + vb + '" aria-hidden="true" focusable="false">' +
    '<g class="body">' +
      '<g class="bob">' +
        '<circle class="head" cx="50" cy="14" r="8"/>' +
        '<g class="j arm-l"><g class="a arm-l-in">' + L(43,30,34,62,'limb') + '</g></g>' +
        '<g class="j arm-r"><g class="a arm-r-in">' + L(57,30,66,62,'limb') + '</g></g>' +
        '<g class="torso-g">' + L(50,28,50,70,'torso') + '</g>' +
        '<g class="j leg-l"><g class="a leg-l-in">' + L(45,70,42,93,'limb') + '<g class="sh sh-l"><g class="b sh-l-in">' + L(42,93,41,114,'limb') + '</g></g>' + '</g></g>' +
        '<g class="j leg-r"><g class="a leg-r-in">' + L(55,70,58,93,'limb') + '<g class="sh sh-r"><g class="b sh-r-in">' + L(58,93,59,114,'limb') + '</g></g>' + '</g></g>' +
      '</g>' +
    '</g>' +
  '</svg>';
}
