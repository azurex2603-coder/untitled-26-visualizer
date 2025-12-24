export const lyricsData = [
    // [Intro]
    { time: 0.000, text: "あー", effect: "matrix" },
    { time: 1.975, text: "だめだ。", effect: "shake" },
    { time: 3.129, text: "何も出ない。", effect: "matrix" },

    // [Verse 1]
    { time: 8.794, text: "点滅する", effect: "blink_cursor_fast" }, 
    { time: 9.461, text: "CURSOR", effect: "glitch" }, 
    { time: 10.275, text: "俺を笑う", effect: "smile_real" },

    { time: 11.027, text: "昨日", effect: "normal" },
    { time: 11.616, text: "IDEA", effect: "float" }, 
    { time: 12.449, text: "不 発", effect: "heavy_impact_slam" }, // 쿵!

    // [쓰레기통 수정: 위에서 뚝 떨어짐]
    { time: 12.957, text: "NO!", effect: "shake" },
    { time: 13.957, text: "ゴミ箱へ", effect: "trash_drop_vertical" }, // 수직 낙하
    { time: 14.541, text: "DUNK!", effect: "trash_crash_land" },    // 바닥 충돌

    { time: 15.120, text: "脳みそ", effect: "shake" },   
    { time: 15.488, text: "CAPACITY", effect: "brain_fill" }, 
    { time: 16.435, text: "PUNK !!", effect: "brain_explode_real" }, 

    { time: 17.151, text: "素材", effect: "normal" },
    { time: 17.600, text: "枯渇", effect: "depletion" }, 
    { time: 18.113, text: "センスも", effect: "normal" },
    { time: 18.565, text: "枯渇", effect: "depletion" }, 

    { time: 19.093, text: "フレーズ", effect: "typewriter_fast" },
    { time: 19.894, text: "即 抹 殺", effect: "morph_violent" }, 

    { time: 21.228, text: "画面の中", effect: "normal" },
    { time: 22.005, text: "波 形", effect: "waveform" }, 

    { time: 22.771, text: "<< どれも", effect: "slide_right_left" },
    { time: 23.110, text: "これも >>", effect: "slide_left_right" }, 
    { time: 23.516, text: "死んだ景色", effect: "fall_gray" }, 

    { time: 24.383, text: "COFFEE", effect: "drip_strong" }, 
    { time: 24.850, text: "OVERDOSE", effect: "emergency_alarm" }, 
    { time: 25.521, text: "胃が痛い", effect: "stomach_pain" }, 

    { time: 26.839, text: "誰か俺に", effect: "normal" },
    { time: 27.558, text: "才能を", effect: "matrix" },
    { time: 28.169, text: "ください", effect: "normal" },

    // [Chorus 1]
    { time: 29.411, text: "書いて", effect: "typewriter_fast" },
    { time: 29.882, text: "作って", effect: "morph_fix" }, 
    { time: 30.382, text: "直して", effect: "rewrite_fast" },

    { time: 31.332, text: "書いて", effect: "typewriter_fast" },
    { time: 31.684, text: "作って", effect: "typewriter_fast" },
    { time: 32.184, text: "壊して", effect: "shatter_slam_appear" }, 

    // [분노]
    { time: 33.390, text: "気に入らぬ", effect: "anger_flash_bg" }, 
    { time: 34.077, text: "全部！", effect: "anger_flash_bg_fast" }, 

    { time: 35.134, text: "最初から", effect: "anger_red_noise" }, 
    { time: 35.887, text: "やり直し", effect: "anger_max_destroy" }, 
    { time: 36.782, text: "Again", effect: "again_zoom_cold" }, 

    // [Chorus 2]
    { time: 37.729, text: "書いて", effect: "typewriter_fast" },
    { time: 38.181, text: "作って", effect: "morph_fix" }, 
    { time: 38.680, text: "直して", effect: "rewrite_fast" },

    { time: 39.601, text: "書いて", effect: "typewriter_fast" },
    { time: 39.977, text: "作って", effect: "typewriter_fast" },
    { time: 40.468, text: "壊して", effect: "shatter_slam_appear" }, 

    { time: 41.685, text: "無限ループ", effect: "infinity_loop" }, 
    { time: 42.555, text: "EXIT?", effect: "rotate_exit" },

    { time: 43.636, text: "Error Code", effect: "matrix_rain_404" }, 
    { time: 44.203, text: "ボコボコ", effect: "chaos_surround_symbols" }, 

    // [Verse 2]
    { time: 45.915, text: "たまに", effect: "normal" },
    { time: 46.266, text: "いいじゃん?", effect: "smile_happy" }, 

    { time: 47.536, text: "翌日", effect: "normal" },
    { time: 48.533, text: "SHIT", effect: "trash_text" }, 
    { time: 48.878, text: "絶 望", effect: "tear_despair" }, 

    // [EAT IT - 강제 겹치기]
    { time: 49.316, text: "自己嫌悪", effect: "slice_diagonal_cut" }, 
    { time: 50.665, text: "EAT IT", effect: "eat_it_force_overlay" }, // [수정] 무조건 나옴

    { time: 51.554, text: "才能の壁", effect: "wall_crash_ready" }, 
    { time: 52.629, text: "HIT IT", effect: "hit_it_explode" },   

    { time: 53.138, text: "100個", effect: "matrix" },
    { time: 54.800, text: "残り1個?", effect: "blink" },

    // [슬롯머신]
    { time: 56.335, text: "ギャンブルだ", effect: "gamble_bg_only" }, 
    { time: 57.750, text: "それでも", effect: "slot_machine_fix" },   

    { time: 59.292, text: "Why ?", effect: "zoom_fast" },          

    { time: 60.022, text: "病気みたい", effect: "sick_fade" }, 
    { time: 61.425, text: "LIE", effect: "fade_out" },

    // [Bridge]
    { time: 64.522, text: "浮かんで", effect: "float" },
    { time: 65.119, text: "消える幻", effect: "fade_out_mist" },
    { time: 66.325, text: "捕まえようと", effect: "normal" },
    { time: 67.489, text: "手を伸ばせば霞む", effect: "blur_text" },

    { time: 69.257, text: "今日はもう", effect: "normal" },
    // [셔터 수정: 확실하게 내리기]
    { time: 70.207, text: "店仕舞い", effect: "shutter_close_force" }, 
    { time: 72.165, text: "...と言いつつ", effect: "rain_save" }, 
    { time: 73.912, text: "まだしない", effect: "rain_cancel" },  

    // [Chorus 3]
    { time: 79.092, text: "書いて", effect: "typewriter_fast" },
    { time: 79.475, text: "作って", effect: "morph_fix" }, 
    { time: 79.976, text: "直して", effect: "rewrite_fast" },

    { time: 80.861, text: "書いて", effect: "typewriter_fast" },
    { time: 81.294, text: "作って", effect: "typewriter_fast" },
    { time: 81.862, text: "壊して", effect: "shatter_slam_appear" },
    
    { time: 82.928, text: "気に入らぬ", effect: "anger_flash_bg" },
    { time: 83.640, text: "全部！", effect: "anger_flash_bg_fast" },

    { time: 84.724, text: "最初から", effect: "anger_red_noise" },
    { time: 85.582, text: "やり直し", effect: "anger_max_destroy" },
    { time: 86.295, text: "AGAIN", effect: "again_zoom_cold" },

    { time: 87.370, text: "書いて", effect: "typewriter_fast" },
    { time: 87.713, text: "作って", effect: "morph_fix" }, 
    { time: 88.212, text: "直して", effect: "rewrite_fast" },

    { time: 89.095, text: "書いて", effect: "typewriter_fast" },
    { time: 89.525, text: "作って", effect: "typewriter_fast" },
    { time: 89.984, text: "壊して", effect: "shatter_slam_appear" },

    { time: 91.232, text: "無限ループ", effect: "infinity_loop" },
    { time: 92.049, text: "出口はどこ？", effect: "rotate_exit" }, 

    { time: 93.178, text: "Error Code", effect: "matrix_rain_404" },
    { time: 93.810, text: "ボコボコ", effect: "chaos_surround_symbols" }, 
    
    // [엔딩]
    { time: 95.000, text: "", effect: "fade_out_finish" }, 

    // [Outro]
    { time: 101.397, text: "あー", effect: "slideLeft" },
    { time: 102.456, text: "くそだ。", effect: "shake" },
    { time: 106.161, text: "腹減った。", effect: "normal" },
    { time: 107.660, text: "...コンビニ行くか。", effect: "typewriter" },
    { time: 112.0, text: "Untitled_26", effect: "glitch" },
    { time: 117.0, text: "Azure", effect: "glitch" }
];