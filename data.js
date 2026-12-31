/* Seed data — VHVN MVP1 (bản web). Đánh dấu {{key|chữ hiển thị}} = từ Hán Việt có giải nghĩa. */
window.SEED = (function () {
const REGIONS = { N: 'Miền Bắc', C: 'Miền Trung', S: 'Miền Nam' };
const LOCATIONS = { gia_tien: 'Gia tiên', than_tai: 'Thần Tài - Thổ Địa', chua: 'Đi Chùa', den_phu: 'Đền/Phủ' };
const PURPOSES = { binh_an: 'Bình an', cong_danh: 'Công danh - Thi cử', tai_loc: 'Tài lộc', tinh_duyen: 'Tình duyên', ta_le: 'Tạ lễ' };
/* 12 vị Hành khiển luân phiên theo Chi của năm (Tý → Hợi). Tý–Dậu theo sách Văn khấn cổ truyền; Tuất, Hợi theo bảng phổ biến, cần thẩm định. */
const HANH_KHIEN = [
  'Chu Vương Hành khiển, Thiên Ôn hành binh chi thần, Lý Tào phán quan',
  'Triệu Vương Hành khiển, Tam Thập Lục Thương hành binh chi thần, Khúc Tào phán quan',
  'Ngụy Vương Hành khiển, Mộc Tinh hành binh chi thần, Tiêu Tào phán quan',
  'Trịnh Vương Hành khiển, Thạch Tinh hành binh chi thần, Liễu Tào phán quan',
  'Sở Vương Hành khiển, Hỏa Tinh hành binh chi thần, Biểu Tào phán quan',
  'Ngô Vương Hành khiển, Thiên Hao hành binh chi thần, Hứa Tào phán quan',
  'Tần Vương Hành khiển, Thiên Mao hành binh chi thần, Ngọc Tào phán quan',
  'Tống Vương Hành khiển, Ngũ Đạo hành binh chi thần, Lâm Tào phán quan',
  'Tề Vương Hành khiển, Ngũ Miếu hành binh chi thần, Tống Tào phán quan',
  'Lỗ Vương Hành khiển, Ngũ Nhạc hành binh chi thần, Cự Tào phán quan',
  'Việt Vương Hành khiển, Thiên Bá hành binh chi thần, Thành Tào phán quan',
  'Lưu Vương Hành khiển, Ngũ Ôn hành binh chi thần, Nguyễn Tào phán quan'
];
const CATS = { chinh: 'Lễ vật chính', huong: 'Hương hoa & Quả', man: 'Đồ cúng mặn/ngọt' };

const glossary = {
  nam_mo: ['Nam mô A Di Đà Phật', 'Câu niệm kính lễ Đức Phật A Di Đà. “Nam mô” nghĩa là quy kính. Thường niệm 3 lần ở đầu và cuối bài khấn.'],
  hoang_thien: ['Hoàng thiên Hậu thổ', 'Trời và Đất. Hoàng thiên là Trời cao, Hậu thổ là Đất dày, hai đấng bao trùm vạn vật theo quan niệm truyền thống.'],
  ton_than: ['Tôn thần', 'Cách gọi tôn kính các vị thần linh.'],
  thanh_hoang: ['Bản cảnh Thành hoàng', 'Vị thần bảo hộ làng, vùng đất nơi mình sinh sống, thường được thờ ở đình làng.'],
  tho_dia: ['Thổ địa', 'Vị thần cai quản đất đai của một ngôi nhà hay một khu vực.'],
  tao_quan: ['Táo quân', 'Thần bếp, trông coi việc bếp núc và nếp sống trong nhà.'],
  gia_tien: ['Tổ khảo, Tổ tỷ', 'Tổ khảo là ông tổ, Tổ tỷ là bà tổ; chỉ chung các bậc tổ tiên đã khuất.'],
  ba_thuc: ['Bá thúc', 'Bác và chú (anh em của cha) đã khuất.'],
  co_di: ['Cô di', 'Cô (chị em của cha) và dì (chị em của mẹ) đã khuất.'],
  huong_linh: ['hương linh', 'Linh hồn người đã khuất.'],
  tin_chu: ['Tín chủ', 'Người đứng ra làm lễ, dâng hương, tức là bạn.'],
  chung_giam: ['chứng giám', 'Chứng kiến và xét thấu tấm lòng thành.'],
  thu_huong: ['thụ hưởng', 'Nhận và hưởng lễ vật được dâng.'],
  ngu_phuong: ['Ngũ phương, Ngũ thổ, Phúc đức Chính thần', 'Các vị thần đất đai ở năm phương (Đông, Tây, Nam, Bắc, Trung tâm) và vị thần ban phúc đức.'],
  long_mach: ['Long mạch', 'Mạch đất tốt theo phong thủy, nơi được tin là tụ khí lành.'],
  tam_bao: ['Tam Bảo', 'Ba ngôi báu của đạo Phật: Phật, Pháp (giáo lý), Tăng (người tu hành). “Chốn Tam Bảo” là chùa.'],
  sam_hoi: ['sám hối', 'Thành thật nhận lỗi và nguyện sửa đổi, không tái phạm.'],
  gia_ho: ['gia hộ', 'Che chở, giúp đỡ.'],
  khong_tu: ['Văn Tuyên Vương Khổng Tử', 'Danh hiệu tôn xưng Khổng Tử, được thờ ở Văn Miếu như biểu tượng của sự học.'],
  dong_tru: ['Đông Trù Tư Mệnh Táo Phủ Thần Quân', 'Danh hiệu đầy đủ của Táo quân: vị thần ở bếp (Đông trù) nắm giữ vận mệnh (Tư mệnh) của gia đình.'],
  xiem_hai: ['xiêm hài áo mũ', 'Bộ mũ, áo, hài (giày) bằng giấy dâng Táo quân làm hành trang về trời.'],
  hanh_khien: ['Hành khiển', 'Vị thần được cử cai quản việc nhân gian trong một năm; mỗi năm một vị, bàn giao vào phút Giao thừa.'],
  nguyet_lao: ['Ông Tơ Bà Nguyệt', 'Vị thần se duyên trong tích cổ, dùng sợi tơ hồng buộc đôi lứa có duyên với nhau.'],
  trung_nguyen: ['Trung nguyên', 'Rằm tháng Bảy. Cùng Thượng nguyên (Rằm tháng Giêng) và Hạ nguyên (Rằm tháng Mười) là ba ngày Rằm lớn.'],
  vu_lan: ['Vu Lan', 'Lễ báo hiếu cha mẹ trong Phật giáo, gắn với tích Mục Kiền Liên cứu mẹ.'],
  nguyen_dan: ['Nguyên đán', 'Buổi sáng đầu tiên của năm mới. Tết Nguyên đán là Tết đầu năm âm lịch.'],
  le_bac: ['lễ bạc tâm thành', 'Lễ vật đơn sơ nhưng lòng thành kính; cách nói khiêm nhường khi kết bài khấn.'],
  phu_ho: ['phù hộ độ trì', 'Che chở và giúp đỡ cho được bình an, thuận lợi.'],
  son_than: ['Sơn thần', 'Thần núi, trông coi vùng đồi núi, nghĩa trang.'],
  giang_phuc: ['giáng phúc lưu ân', 'Ban phúc lành và để lại ơn huệ.'],
  thai_tue: ['Kim niên Đương cai Thái tuế chí đức Tôn thần', 'Vị thần cai quản năm hiện tại, trông coi mọi việc nhân gian trong năm đó.'],
  so_cau: ['sở cầu tất ứng, sở nguyện tòng tâm', 'Điều cầu xin ắt được đáp ứng, điều mong ước được như ý.'],
  dai_hung: ['Đại Hùng Bảo Điện', 'Tên gọi chính điện của chùa, nơi thờ Phật, Đại Hùng là danh hiệu tôn kính Đức Phật.'],
  thien_long: ['Thiên Long Bát Bộ', 'Tám loài chúng sinh (trời, rồng…) hộ trì Phật pháp theo kinh Phật.'],
  di_lac: ['Di Lặc Tôn Phật', 'Vị Phật tương lai theo Phật giáo; người Việt thường khấn Ngài vào dịp đầu năm, mong năm mới an vui.'],
  tam_duong: ['Tam dương khai thái', 'Ba hào dương mở vận hanh thông: chỉ khí xuân mới đến, mọi sự tốt lành.'],
  minh_nien: ['Minh niên khang thái', 'Năm mới khỏe mạnh, yên vui. “Trú dạ cát tường” là ngày đêm đều tốt lành.'],
  am_phu: ['Âm phù dương trợ', 'Được cõi âm phù hộ và cõi dương giúp đỡ.'],
  cao_tang: ['Cao Tằng Tổ khảo, Cao Tằng Tổ tỷ', 'Các bậc tổ tiên nhiều đời: Cao tổ (đời kỵ), Tằng tổ (đời cụ); khảo là ông, tỷ là bà.'],
  tue_tru: ['tuế trừ cáo tế', 'Lễ cáo cúng vào ngày cuối năm (tuế trừ), báo với thần linh, tổ tiên năm cũ đã hết.'],
  cu_lao: ['cù lao', 'Công lao khó nhọc của cha mẹ nuôi con (từ “cù lao chín chữ” trong Kinh Thi).'],
  tu_linh: ['Tiền Chu Tước, Hậu Huyền Vũ, Tả Thanh Long, Hữu Bạch Hổ', 'Bốn vị thần linh trấn giữ bốn hướng trước, sau, trái, phải của khu đất theo phong thủy.'],
  vong_cuc: ['võng cực', 'Công ơn lớn lao không cùng của cha mẹ, tổ tiên.'],
  am_phan: ['âm phần', 'Phần mộ, nơi an nghỉ của người đã khuất.'],
  tong_cuu: ['tống cựu nghinh tân', 'Tiễn năm cũ, đón năm mới.'],
  tien_chu: ['tiền chủ hậu chủ', 'Vong linh những người từng sống hoặc có duyên với mảnh đất mình đang ở.'],
  ngu_tu: ['Ngũ tự gia thần', 'Năm vị thần trong nhà theo lễ xưa (cửa, ngõ, bếp, giếng, trung tâm nhà); Táo Quân đứng đầu.'],
  than_tai_vi_tien: ['Thần Tài vị tiền', 'Cách gọi kính Thần Tài, vị thần mang tài lộc cho gia đình, cửa hàng.'],
  xa_toi: ['xá tội vong nhân', 'Ngày tha tội cho vong hồn theo tín ngưỡng dân gian, các vong linh được về dương gian nhận lễ.']
};

const OPEN_GT = `{{nam_mo}}! (3 lần)

Con kính lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy {{hoang_thien}}, chư vị {{ton_than}}.`;
const PROFILE_LINES = `{{tin_chu}} con là: [HỌ_TÊN], tuổi [TUỔI_CAN_CHI].
Ngụ tại: [ĐỊA_CHỈ].`;
const CLOSE = `Chúng con {{le_bac}}, trước án kính lễ, cúi xin chứng giám.

Nam mô A Di Đà Phật! (3 lần)`;

const prayers = [
{ id: 'p01', title: 'Văn khấn Gia tiên ngày Rằm, Mùng 1 và ngày lễ', loc: 'gia_tien', purposes: ['binh_an'], monthly: true,
  tips: ['Thắp 1 hoặc 3 nén hương (số lẻ). Thắp xong, đứng ngay ngắn, chắp tay rồi mới khấn.', 'Lễ cơ bản: hương, hoa tươi, đĩa quả, chén nước sạch. Không cần mâm cao cỗ đầy.'],
  trad: `${OPEN_GT}
Con kính lạy ngài {{thanh_hoang}}, ngài Bản xứ {{tho_dia}}, ngài Bản gia {{tao_quan}} cùng chư vị Tôn thần cai quản trong xứ này.
Con kính lạy các cụ {{gia_tien}}, {{ba_thuc}}, {{co_di}} cùng toàn thể {{huong_linh}} gia tiên nội ngoại.

${PROFILE_LINES}

Hôm nay là [NGÀY_ÂM_LỊCH] năm [NĂM_ÂM_LỊCH], tín chủ con thành tâm sắm sửa hương hoa, lễ vật, trà quả, thắp nén tâm hương dâng lên trước án.

Kính mời ngài Bản cảnh Thành hoàng, ngài Bản xứ Thổ địa, ngài Bản gia Táo quân cùng chư vị Tôn thần, các cụ Tổ khảo, Tổ tỷ và hương linh gia tiên nội ngoại về {{chung_giam}} lòng thành, {{thu_huong}} lễ vật.

Cúi xin {{phu_ho}} cho toàn gia chúng con được mạnh khỏe, bình an, gia đạo hòa thuận, công việc hanh thông, mọi sự tốt lành.

${CLOSE}`,
  modern: `Nam mô A Di Đà Phật (3 lần).

Con kính lạy các vị thần linh cai quản nơi đây, cùng ông bà tổ tiên nội ngoại.

Con tên là [HỌ_TÊN], tuổi [TUỔI_CAN_CHI], đang sống tại [ĐỊA_CHỈ].

Hôm nay là [NGÀY_ÂM_LỊCH] năm [NĂM_ÂM_LỊCH]. Con thắp nén hương, dâng chút hoa quả để tưởng nhớ và cảm ơn ông bà tổ tiên đã luôn dõi theo, che chở cho gia đình mình.

[TÂM_NGUYỆN]

Con xin kính mời các vị cùng ông bà tổ tiên chứng giám tấm lòng của con.

Nam mô A Di Đà Phật (3 lần).`,
  hints: ['Kể ngắn một điều bạn biết ơn trong tháng vừa qua.', 'Nói một mong muốn cụ thể: sức khỏe của bố mẹ, một kỳ thi, một dự định.', 'Hứa một việc tốt bạn sẽ làm, ví dụ gọi về nhà thường xuyên hơn.'] },

{ id: 'p02', title: 'Văn khấn Thổ Công, Thần Tài và các vị thần (Mùng 1, Rằm)', loc: 'than_tai', purposes: ['tai_loc', 'binh_an'], monthly: true, src: 'Văn khấn cổ truyền Việt Nam', 
  tips: ['Lễ Mùng 1 (lễ Sóc) và chiều tối ngày Rằm (lễ Vọng) chủ yếu là lễ chay: hương, hoa, trầu cau, quả. Có thể thêm rượu, gà luộc nếu muốn.', 'Lễ vật giản dị là đủ: hương, hoa, lá trầu, quả cau, chén nước. Điều cốt yếu là lòng thành.'],
  trad: `{{nam_mo}}! (3 lần)

Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy {{hoang_thien}} chư vị {{ton_than}}.
Con kính lạy ngài Đông Thần quân.
Con kính lạy ngài Bản gia {{tho_dia}} {{long_mach}}.
Con kính lạy các ngài {{ngu_phuong|Ngũ phương, Ngũ thổ, Phúc đức Tôn thần}}.
Con kính lạy ngài Tiền hậu Địa chủ Tài thần.
Con kính lạy các Tôn thần cai quản trong khu vực này.

${PROFILE_LINES}

Hôm nay là [NGÀY_ÂM_LỊCH] năm [NĂM_ÂM_LỊCH], tín chủ con thành tâm sửa biện hương hoa lễ vật, kim ngân trà quả, đốt nén hương thơm dâng lên trước án. Chúng con thành tâm kính mời: ngài {{thai_tue}}, ngài Bản cảnh Thành hoàng chư vị Đại Vương, ngài Đông trù Tư mệnh Táo phủ Thần quân, ngài Bản gia Thổ địa Long mạch Tôn thần, các ngài Ngũ phương, Ngũ thổ, Phúc đức chính thần, các vị Tôn thần cai quản trong khu vực này.

Cúi xin các Ngài nghe thấu lời mời, thương xót tín chủ, giáng lâm trước án, chứng giám lòng thành, thụ hưởng lễ vật, phù trì tín chủ chúng con toàn gia an lạc, công việc hanh thông. Người người được bình an, lộc tài tăng tiến, tâm đạo mở mang, {{so_cau}}.

Chúng con {{le_bac}}, trước án kính lễ, cúi xin được {{phu_ho}}.

Nam mô A Di Đà Phật! (3 lần)`,
  modern: `Nam mô A Di Đà Phật (3 lần).

Con kính lạy Thổ Công, Thần Tài cùng các vị thần linh cai quản nơi đây.

Con là [HỌ_TÊN], tuổi [TUỔI_CAN_CHI], ở tại [ĐỊA_CHỈ].

Hôm nay là [NGÀY_ÂM_LỊCH] năm [NĂM_ÂM_LỊCH], con dâng nén hương và chút hoa quả, cảm ơn các ngài đã cho gia đình con một tháng yên ổn, làm ăn thuận lợi.

[TÂM_NGUYỆN]

Con xin hứa làm ăn ngay thẳng, giữ chữ tín với mọi người. Kính mong các ngài chứng giám.

Nam mô A Di Đà Phật (3 lần).`,
  hints: ['Nói về công việc bạn đang làm và điều bạn mong cải thiện.', 'Cầu điều cụ thể, vừa sức: khách hàng ổn định, đồng nghiệp hòa thuận.'] },

{ id: 'p03', title: 'Văn khấn Thần Tài (ngày Vía mùng 10 tháng Giêng)', loc: 'than_tai', purposes: ['tai_loc'], holiday: 'via-than-tai', src: 'Văn khấn cổ truyền Việt Nam', 
  tips: ['Ngày thường cúng Thần Tài đơn giản: trầu, nước, trái cây. Ngày vía, Tết, Rằm, Mùng 1 có thể cúng cỗ mặn.', 'Mua vàng ngày Vía Thần Tài là tập quán mới, không bắt buộc. Chỉ mua vừa khả năng.'],
  trad: `{{nam_mo}}! (3 lần)

Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy {{hoang_thien}} chư vị {{ton_than}}.
Con kính lạy ngài {{dong_tru}}.
Con kính lạy {{than_tai_vi_tien}}.
Con kính lạy các ngài Thần linh, {{tho_dia}} cai quản trong xứ này.

${PROFILE_LINES}

Hôm nay là [NGÀY_ÂM_LỊCH] năm [NĂM_ÂM_LỊCH], tín chủ con thành tâm sửa biện hương hoa, lễ vật, kim ngân, trà quả và các thứ cúng dâng, bày ra trước án, kính mời ngài Thần Tài vị tiền.

Cúi xin Thần Tài thương xót tín chủ, giáng lâm trước án, chứng giám lòng thành, thụ hưởng lễ vật, phù trì tín chủ chúng con an ninh khang thái, vạn sự tốt lành, gia đạo hưng long thịnh vượng, lộc tài tăng tiến, tâm đạo mở mang, {{so_cau}}.

Chúng con {{le_bac}}, trước án kính lễ, cúi xin được {{phu_ho}}.

Nam mô A Di Đà Phật! (3 lần)`,
  modern: `Nam mô A Di Đà Phật (3 lần).

Con kính lạy Thần Tài, Thổ Địa cùng các vị thần linh.

Con là [HỌ_TÊN], tuổi [TUỔI_CAN_CHI], ở tại [ĐỊA_CHỈ].

Hôm nay là [NGÀY_ÂM_LỊCH] năm [NĂM_ÂM_LỊCH], ngày Vía Thần Tài đầu năm. Con dâng lễ mọn, mong một năm làm việc chăm chỉ và được đền đáp xứng đáng.

[TÂM_NGUYỆN]

Con xin kính mời các ngài chứng giám.

Nam mô A Di Đà Phật (3 lần).`,
  hints: ['Đặt một mục tiêu công việc cho năm mới và nói ra.', 'Nhắc mình về chi tiêu hợp lý, không chạy theo may rủi.'] },

{ id: 'p04', title: 'Văn khấn lễ Phật tại chùa', loc: 'chua', purposes: ['binh_an'], src: 'Văn khấn cổ truyền Việt Nam', 
  tips: ['Lễ theo thứ tự: ban Đức Ông trước, rồi chính điện (Tam Bảo), các ban thờ khác, cuối cùng là nhà Tổ.', 'Chính điện chỉ dâng lễ chay: hương, hoa (sen, huệ, ngâu), quả, oản. Không đặt lễ mặn, vàng mã hay tiền lên ban Phật; công đức bỏ vào hòm.'],
  trad: `{{nam_mo}}! (3 lần)

Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.

Hôm nay là [NGÀY_ÂM_LỊCH] năm [NĂM_ÂM_LỊCH].
Đệ tử con là: [HỌ_TÊN], tuổi [TUỔI_CAN_CHI].
Ngụ tại: [ĐỊA_CHỈ].

Cùng toàn thể gia đình thành tâm trước {{dai_hung}}, kính lạy Đức Phật Thích Ca, Đức Phật Di Đà, mười phương chư Phật, Vô thượng Phật pháp, Quan Âm Đại sỹ cùng Hiền Thánh Tăng.

Đệ tử lâu đời lâu kiếp,
Nghiệp chướng nặng nề.
Nay đến trước Phật đài,
Thành tâm {{sam_hoi}}.
Thề tránh điều dữ,
Nguyện làm việc lành.
Ngửa trông ơn Phật,
Quán Âm Đại sỹ,
Chư Thánh Hiền Tăng,
{{thien_long}},
Hộ pháp Thiên thần,
Từ bi {{gia_ho}}.

Cúi xin các vị phù hộ cho chúng con và cả gia đình tâm không phiền não, thân không bệnh tật, hằng ngày an vui làm việc theo pháp Phật nhiệm màu, để cho vận đáo hanh thông, muôn thuở nhuần ơn Phật pháp.

Đặng xin cứu độ cho các bậc Tôn trưởng, cha mẹ, anh em, thân bằng quyến thuộc, cùng cả chúng sinh đều thành Phật đạo.

Chúng con {{le_bac}}, cúi xin được {{phu_ho}}.

Nam mô A Di Đà Phật! (3 lần)`,
  modern: `Nam mô A Di Đà Phật (3 lần).

Con kính lạy Đức Phật, chư vị Bồ Tát.

Con là [HỌ_TÊN], tuổi [TUỔI_CAN_CHI], ở tại [ĐỊA_CHỈ].

Hôm nay là [NGÀY_ÂM_LỊCH] năm [NĂM_ÂM_LỊCH], con đến chùa để tĩnh tâm, nhìn lại bản thân. Con xin nhận những lỗi lầm mình đã mắc và mong sửa đổi.

[TÂM_NGUYỆN]

Con nguyện tránh điều dữ, làm việc lành, sống tử tế, biết đủ, biết ơn. Mong cho gia đình con và mọi người đều được bình an.

Nam mô A Di Đà Phật (3 lần).`,
  hints: ['Đi chùa là để tĩnh tâm: nói về điều khiến bạn bận lòng và mong muốn buông bỏ.', 'Có thể cầu an cho một người thân cụ thể, gọi tên người đó.'] },

{ id: 'p05', title: 'Văn khấn cầu thi cử, công danh (Văn Miếu, đền thờ)', loc: 'den_phu', purposes: ['cong_danh'],
  tips: ['Ở Văn Miếu - Quốc Tử Giám không xoa đầu rùa đá, không chạm vào bia Tiến sĩ (di sản cần bảo vệ).', 'Lễ đơn giản: hoa, quả, bút. Thành tâm và chăm học quan trọng hơn lễ to.'],
  trad: `Con kính lạy chín phương Trời, mười phương Chư Phật.
Con kính lạy Đức {{khong_tu}}, các bậc Tiên hiền, Tiên nho cùng chư vị {{ton_than}} cai quản nơi đây.

Con tên là: [HỌ_TÊN], tuổi [TUỔI_CAN_CHI].
Ngụ tại: [ĐỊA_CHỈ].

Hôm nay là [NGÀY_ÂM_LỊCH] năm [NĂM_ÂM_LỊCH], con thành tâm đến trước án, dâng nén hương thơm, lễ vật đơn sơ.

Con xin hứa chăm chỉ học tập, rèn luyện, giữ lòng trung thực. Cúi xin các ngài soi xét, ban cho con trí tuệ minh mẫn, tinh thần vững vàng, bình tĩnh tự tin để đạt kết quả xứng đáng với công sức đã bỏ ra.

Con {{le_bac}}, cúi xin chứng giám.

Cẩn cáo!`,
  modern: `Con kính lạy các bậc Tiên hiền, Tiên nho cùng các vị thần linh nơi đây.

Con là [HỌ_TÊN], tuổi [TUỔI_CAN_CHI], ở tại [ĐỊA_CHỈ].

Hôm nay là [NGÀY_ÂM_LỊCH] năm [NĂM_ÂM_LỊCH], con đến đây trước một chặng học tập, công việc quan trọng.

[TÂM_NGUYỆN]

Con hứa sẽ cố gắng hết sức, trung thực trong thi cử. Mong các ngài cho con sự bình tĩnh và sáng suốt.

Cẩn cáo!`,
  hints: ['Nêu rõ kỳ thi hoặc mục tiêu: tên kỳ thi, ngày thi, ngành học, vị trí ứng tuyển.', 'Nói kế hoạch ôn tập của bạn, coi đây là lời hứa với chính mình.'] },

{ id: 'p06', title: 'Văn khấn cầu duyên', loc: 'chua', purposes: ['tinh_duyen'],
  tips: ['Cầu duyên phổ biến ở chùa Hà (Hà Nội), Phủ Tây Hồ, chùa Bà Thiên Hậu (TP.HCM). Ăn mặc kín đáo, giữ trật tự.', 'Lễ chay: hoa, quả, trầu cau. Không cần mua lễ đắt tiền hay “gửi tiền” để cầu duyên.'],
  trad: `{{nam_mo}}! (3 lần)

Đệ tử con thành tâm kính lạy mười phương chư Phật, Đức Quán Thế Âm Bồ Tát, chư vị Bồ Tát.
Con kính lạy {{nguyet_lao}} cùng chư vị {{ton_than}} ngự tại nơi đây.

Đệ tử con là: [HỌ_TÊN], tuổi [TUỔI_CAN_CHI].
Ngụ tại: [ĐỊA_CHỈ].

Hôm nay là [NGÀY_ÂM_LỊCH] năm [NĂM_ÂM_LỊCH], đệ tử con thành tâm dâng hương hoa, lễ vật, kính lễ trước án.

Con xin các ngài soi xét tấm lòng, ban cho con duyên lành, sớm gặp được người hiểu mình, thương mình, cùng nhau xây dựng cuộc sống yên ấm, chân thành.

Con {{le_bac}}, cúi xin chứng giám.

Nam mô A Di Đà Phật! (3 lần)`,
  modern: `Nam mô A Di Đà Phật (3 lần).

Con kính lạy Đức Phật, Bồ Tát và Ông Tơ Bà Nguyệt.

Con là [HỌ_TÊN], tuổi [TUỔI_CAN_CHI], ở tại [ĐỊA_CHỈ].

Hôm nay là [NGÀY_ÂM_LỊCH] năm [NĂM_ÂM_LỊCH], con đến đây với mong muốn có một mối quan hệ tốt đẹp.

[TÂM_NGUYỆN]

Con sẽ sống chân thành, biết yêu thương bản thân và người khác. Mong các ngài chứng giám.

Nam mô A Di Đà Phật (3 lần).`,
  hints: ['Mô tả mối quan hệ bạn mong có bằng các giá trị: tôn trọng, chân thành, cùng chí hướng.', 'Nếu đã có người thương, có thể cầu cho hai người hiểu nhau hơn.'] },

{ id: 'p07', title: 'Văn khấn Tết Ông Công Ông Táo', loc: 'gia_tien', purposes: ['binh_an'], holiday: 'ong-tao', src: 'Văn khấn cổ truyền Việt Nam', 
  tips: ['Cúng trước 12h trưa ngày 23 (miền Bắc) hoặc buổi tối (miền Nam). Đặt lễ ở bàn thờ gia tiên hoặc bàn sạch gần bếp.', 'Thả cá chép: nghiêng túi sát mặt nước cho cá tự bơi ra. Mang túi nilon và tro vàng mã về, không xả xuống sông hồ.'],
  trad: `{{nam_mo}}! (3 lần)

Con kính lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy ngài {{dong_tru}}.

${PROFILE_LINES}

Hôm nay là [NGÀY_ÂM_LỊCH] năm [NĂM_ÂM_LỊCH], tín chủ con thành tâm sửa biện hương hoa, vật phẩm, {{xiem_hai}}, nghi lễ cung trần, dâng lên trước án, dâng hiến Tôn thần, đốt nén tâm hương, dốc lòng bái thỉnh.

Chúng con kính mời ngài Đông Trù Tư Mệnh Táo Phủ Thần Quân giáng lâm trước án, thụ hưởng lễ vật.

Phỏng theo lệ cũ, Ngài là vị chủ {{ngu_tu}}, soi xét lòng trần, Táo Quân chứng giám. Trong năm sai phạm, các tội lỗi lầm, cúi xin Tôn thần gia ân châm chước, ban lộc ban phước, phù hộ toàn gia, gái trai, trẻ già an ninh khang thái.

Dãi tấm lòng thành, cúi xin chứng giám.

Nam mô A Di Đà Phật! (3 lần)`,
  modern: `Nam mô A Di Đà Phật (3 lần).

Con kính lạy ngài Đông Trù Tư Mệnh Táo Phủ Thần Quân.

Con tên là [HỌ_TÊN], ngụ tại [ĐỊA_CHỈ].

Hôm nay là [NGÀY_ÂM_LỊCH] năm [NĂM_ÂM_LỊCH], con dâng chút lễ mọn bày tỏ lòng biết ơn các ngài đã giữ cho gian bếp và ngôi nhà luôn ấm cúng, bình an suốt một năm qua.

[TÂM_NGUYỆN]

Sang năm mới, con cầu mong gia đình luôn mạnh khỏe, hòa thuận, công việc hanh thông.

Nam mô A Di Đà Phật (3 lần).`,
  hints: ['Nhìn lại một năm của gia đình: điều gì tốt, điều gì muốn thay đổi.', 'Hứa một nếp sống mới cho gia đình, ví dụ ăn tối cùng nhau nhiều hơn.'] },

{ id: 'p08', title: 'Văn khấn Giao thừa ngoài trời', loc: 'gia_tien', purposes: ['binh_an'], holiday: 'giao-thua', src: 'Văn khấn cổ truyền Việt Nam', 
  tips: ['Mâm lễ Giao thừa đặt ở sân hoặc trước cửa nhà, cúng đúng thời khắc chuyển năm (giờ Tý, khoảng 23h–0h).', 'Tên vị Hành khiển thay đổi theo năm và đã được điền sẵn. Cúng ngoài trời xong mới cúng Giao thừa trong nhà.'],
  trad: `{{nam_mo}}! (3 lần)

Kính lạy Đức Đương lai hạ sinh {{di_lac}}.
Kính lạy {{hoang_thien}} chư vị {{ton_than}}.
Kính lạy ngài Cựu niên [HÀNH_KHIỂN_CŨ].
Kính lạy ngài Đương niên [HÀNH_KHIỂN_MỚI].
Kính lạy ngài {{thanh_hoang|Bản cảnh Thành hoàng}} chư vị Đại Vương.
Kính lạy ngài Bản xứ Thần linh {{tho_dia}}, ngài Định phúc {{tao_quan}}, các ngài Địa chúa {{long_mach}} Tôn thần và tất cả các Thần linh cai quản trong khu vực này.

Nay là giờ phút Giao thừa năm [NĂM_ÂM_LỊCH] sang năm [NĂM_MỚI].
${PROFILE_LINES}

Phút thiêng Giao thừa vừa tới, năm cũ qua đi, đón mừng năm mới, {{tam_duong}}, vạn tượng canh tân. Nay ngài {{thai_tue|Thái tuế chí đức Tôn thần}} trên vâng lệnh Thượng đế giám sát vạn dân, dưới bảo hộ sinh linh, tảo trừ yêu nghiệt. Quan cũ về triều để khuyết, lưu phúc lưu ân. Quan mới xuống thay, thể đức hiếu sinh, ban tài tiếp lộc.

Nhân buổi tân xuân, chúng con thành tâm sửa biện hương hoa vật phẩm, nghi lễ cung trần, dâng lên trước án, cúng dâng Phật Thánh, dâng hiến Tôn thần, đốt nén tâm hương, dốc lòng bái thỉnh.

Chúng con kính mời ngài Cựu niên [HÀNH_KHIỂN_CŨ], ngài Đương niên [HÀNH_KHIỂN_MỚI], ngài Bản cảnh Thành hoàng chư vị Đại Vương, ngài Bản xứ Thần linh Thổ địa, ngài Định phúc Táo quân, ngài Phúc đức chính thần, các ngài Ngũ phương, Ngũ thổ, Long mạch Tài thần và tất cả các Thần linh cai quản trong khu vực này. Cúi xin giáng lâm trước án, thụ hưởng lễ vật.

Nguyện cho chúng con: {{minh_nien}}, trú dạ cát tường. Độ cho chúng con mọi duyên thuận lợi, công việc hanh thông. Người người được chữ bình an, tháng ngày được hưởng phần lợi lộc. {{am_phu}}, sở nguyện tòng tâm. Bốn mùa không hạn ách nào xâm, tám tiết có điềm lành tiếp ứng.

Dãi tấm lòng thành, cúi xin chứng giám.

Cẩn cáo!`,
  modern: `Nam mô A Di Đà Phật (3 lần).

Con kính lạy Trời Đất, các vị thần linh cai quản năm cũ và năm mới.

Con là [HỌ_TÊN], tuổi [TUỔI_CAN_CHI], ở tại [ĐỊA_CHỈ].

Phút Giao thừa năm [NĂM_ÂM_LỊCH] sang năm [NĂM_MỚI] đã đến. Con cảm ơn một năm đã qua, với cả những điều vui và những bài học.

[TÂM_NGUYỆN]

Con mong năm mới cả nhà mạnh khỏe, bình an, sống tốt với nhau. Kính mong các ngài chứng giám.

Nam mô A Di Đà Phật (3 lần).`,
  hints: ['Nói một điều bạn muốn để lại phía sau cùng năm cũ.', 'Nói một mong ước cho năm mới, cho mình và cho người thân.'] },

{ id: 'p09', title: 'Văn khấn Gia tiên ngày Tết (Mùng 1 Tết)', loc: 'gia_tien', purposes: ['binh_an'], holiday: 'tet',
  tips: ['Sáng Mùng 1, cả nhà chỉnh tề quần áo, người chủ gia đình thắp hương khấn trước, con cháu lễ sau.', 'Mâm cúng Tết tùy miền nhưng nên có bánh chưng/bánh tét, mâm ngũ quả và chén nước sạch.'],
  trad: `${OPEN_GT}
Con kính lạy ngài {{thanh_hoang}}, ngài Bản xứ {{tho_dia}}, ngài Bản gia {{tao_quan}} cùng chư vị Tôn thần.
Con kính lạy các cụ {{gia_tien}}, {{ba_thuc}}, {{co_di}} cùng toàn thể {{huong_linh}} gia tiên nội ngoại.

${PROFILE_LINES}

Nay nhân tiết {{nguyen_dan}}, [NGÀY_ÂM_LỊCH] năm [NĂM_ÂM_LỊCH], con cháu chúng con thành tâm sửa biện hương hoa, phẩm oản, mâm ngũ quả, bánh chưng cùng các thứ lễ nghi, dâng lên trước án.

Kính mời các cụ Tổ khảo, Tổ tỷ, hương linh gia tiên nội ngoại về {{chung_giam}} lòng thành, {{thu_huong}} lễ vật, đón Tết cùng con cháu.

Cúi xin phù hộ cho toàn gia chúng con năm mới mạnh khỏe, bình an, con cháu học hành tiến bộ, công việc hanh thông, gia đạo hưng long.

${CLOSE}`,
  modern: `Nam mô A Di Đà Phật (3 lần).

Con kính lạy các vị thần linh cùng ông bà tổ tiên nội ngoại.

Con là [HỌ_TÊN], tuổi [TUỔI_CAN_CHI], ở tại [ĐỊA_CHỈ].

Hôm nay là [NGÀY_ÂM_LỊCH] năm [NĂM_ÂM_LỊCH], ngày đầu năm mới. Con cháu sum họp, dâng mâm cỗ Tết kính mời ông bà tổ tiên về ăn Tết cùng gia đình.

[TÂM_NGUYỆN]

Con cảm ơn ông bà đã cho chúng con một gia đình để trở về. Kính mong ông bà chứng giám.

Nam mô A Di Đà Phật (3 lần).`,
  hints: ['Báo cáo với ông bà một tin vui của gia đình trong năm qua.', 'Gửi lời chúc cho từng thành viên trong nhà.'] },

{ id: 'p10', title: 'Văn khấn Gia tiên Rằm tháng Bảy (Vu Lan)', loc: 'gia_tien', purposes: ['binh_an'], holiday: 'vu-lan', src: 'Văn khấn cổ truyền Việt Nam', 
  tips: ['Rằm tháng Bảy sắm hai lễ: lễ gia tiên trong nhà (hương, hoa, xôi, cỗ mặn) và lễ cúng chúng sinh ngoài sân.', 'Ngày Vu Lan, việc báo hiếu cha mẹ còn sống, như về thăm hay gọi điện, quan trọng hơn lễ vật.'],
  trad: `{{nam_mo}}! (3 lần)

Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy Tổ tiên nội ngoại và chư vị {{huong_linh|Hương linh}}.

${PROFILE_LINES}

Hôm nay là [NGÀY_ÂM_LỊCH] năm [NĂM_ÂM_LỊCH], nhân gặp tiết {{vu_lan}} vào dịp {{trung_nguyen}}, chúng con nhớ đến tổ tiên ông bà cha mẹ đã sinh thành ra chúng con, gây dựng cơ nghiệp, xây đắp nền nhân, khiến nay chúng con được hưởng âm đức.

Chúng con cảm nghĩ ơn đức {{cu_lao}} khôn báo, cảm công trời biển khó đền, nên tín chủ con sửa sang lễ vật, hương hoa, trà quả, kim ngân, thắp nén tâm hương, thành tâm kính lên các cụ {{cao_tang}}, {{ba_thuc}}, Đệ huynh, {{co_di}}, Tỷ muội và tất cả hương hồn trong nội tộc, ngoại tộc của họ [HỌ].

Cúi xin các vị thương xót cháu con, linh thiêng hiện về, chứng giám lòng thành, thụ hưởng lễ vật, phù hộ cho con cháu mạnh khỏe bình an, lộc tài vượng tiến, vạn sự tốt lành, gia đạo hưng long, hướng về chính giáo.

Chúng con {{le_bac}}, trước án kính lễ, cúi xin được {{phu_ho}}.

Nam mô A Di Đà Phật! (3 lần)`,
  modern: `Nam mô A Di Đà Phật (3 lần).

Con kính lạy ông bà tổ tiên nội ngoại họ [HỌ].

Con là [HỌ_TÊN], tuổi [TUỔI_CAN_CHI], ở tại [ĐỊA_CHỈ].

Hôm nay là [NGÀY_ÂM_LỊCH] năm [NĂM_ÂM_LỊCH], mùa Vu Lan báo hiếu. Con thắp hương tưởng nhớ ông bà tổ tiên và biết ơn cha mẹ đã sinh thành, nuôi dưỡng con.

[TÂM_NGUYỆN]

Con nguyện sống tốt để cha mẹ yên lòng. Kính mong ông bà chứng giám.

Nam mô A Di Đà Phật (3 lần).`,
  hints: ['Nhắc tên một người thân đã khuất và một kỷ niệm với họ.', 'Hứa một việc làm cụ thể cho cha mẹ trong tháng này.'] },

{ id: 'p11', title: 'Văn khấn tạ lễ cuối năm Thần Tài - Thổ Địa', loc: 'than_tai', purposes: ['ta_le'], holiday: 'giao-thua',
  tips: ['Tạ lễ thường làm trong những ngày cuối tháng Chạp, trước hoặc sau khi dọn dẹp bàn thờ.', 'Lau dọn bàn thờ bằng khăn sạch và nước thơm (gừng, ngũ vị). Không cần thay tượng mỗi năm.'],
  trad: `${OPEN_GT}
Con kính lạy ngài Bản gia {{tho_dia}} {{long_mach}} Tôn thần, các ngài {{ngu_phuong}}, ngài Thần Tài vị tiền.

${PROFILE_LINES}

Hôm nay là [NGÀY_ÂM_LỊCH] năm [NĂM_ÂM_LỊCH], năm cũ sắp qua, tín chủ con thành tâm sắm lễ tạ ơn các ngài đã che chở cho gia đình, cửa hàng chúng con một năm làm ăn yên ổn.

Cúi xin các ngài lượng thứ những điều sơ suất trong năm, tiếp tục phù trì cho năm mới công việc thuận lợi, tài lộc vững bền, gia đạo bình an.

${CLOSE}`,
  modern: `Nam mô A Di Đà Phật (3 lần).

Con kính lạy Thần Tài, Thổ Địa cùng các vị thần linh nơi đây.

Con là [HỌ_TÊN], tuổi [TUỔI_CAN_CHI], ở tại [ĐỊA_CHỈ].

Hôm nay là [NGÀY_ÂM_LỊCH] năm [NĂM_ÂM_LỊCH], cuối năm, con dâng lễ cảm ơn các ngài đã cho gia đình con một năm làm ăn ổn định.

[TÂM_NGUYỆN]

Kính mong các ngài chứng giám.

Nam mô A Di Đà Phật (3 lần).`,
  hints: ['Điểm lại kết quả công việc năm qua mà bạn biết ơn.', 'Xin lỗi về điều chưa làm tốt và nói cách bạn sẽ sửa.'] },

{ id: 'p12', title: 'Văn khấn Thần linh nơi mộ (tảo mộ Thanh Minh)', loc: 'gia_tien', purposes: ['binh_an'], holiday: 'thanh-minh', src: 'Văn khấn cổ truyền Việt Nam', 
  tips: ['Khấn Thần linh, Thổ địa nơi nghĩa trang trước, sau đó mới khấn tại mộ người thân.', 'Lễ gồm hương đèn, trầu cau, hoa quả. Không đốt vàng mã gần cỏ khô; thu gom rác mang về.'],
  trad: `{{nam_mo}}! (3 lần)

Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy {{hoang_thien}} chư vị {{ton_than}}.
Con kính lạy các ngài Thần linh bản xứ cai quản trong khu vực này.

Hôm nay là [NGÀY_ÂM_LỊCH] năm [NĂM_ÂM_LỊCH].
${PROFILE_LINES}

Nhân tiết Thanh minh, tín chủ con thành tâm sắm lễ, quả cau lá trầu, hương hoa trà quả, thắp nén tâm hương kính dâng trước án, kính mời chư vị Tôn thần lai lâm chiếu giám.

Gia đình chúng con có phần mộ của ông bà tổ tiên táng tại xứ này, nay đến tảo mộ, sửa sang xây đắp, vì vậy chúng con xin kính cáo các đấng Thần linh, Thổ công, Thổ phủ Long mạch, {{tu_linh}} và chư vị Tôn thần cai quản trong khu vực này.

Chúng con kính mời các vị chư Thần về đây chứng giám lòng thành, thụ hưởng lễ vật, độ cho vong linh được an nhàn yên ổn, siêu thoát. Cúi xin các vị {{phu_ho}} cho tín chủ chúng con toàn gia mạnh khỏe an bình, bốn mùa không tật ách, tám tiết hưởng thái bình.

Nam mô A Di Đà Phật! (3 lần)`,
  modern: `Nam mô A Di Đà Phật (3 lần).

Con kính lạy các vị thần linh cai quản nơi đây.

Con là [HỌ_TÊN], tuổi [TUỔI_CAN_CHI], ở tại [ĐỊA_CHỈ].

Hôm nay là [NGÀY_ÂM_LỊCH] năm [NĂM_ÂM_LỊCH], tiết Thanh minh, con cháu về thăm, dọn cỏ, sửa sang mộ phần cho ông bà. Con xin phép các ngài cho gia đình được làm việc này.

[TÂM_NGUYỆN]

Mong các ngài chứng giám và che chở cho nơi ông bà yên nghỉ.

Nam mô A Di Đà Phật (3 lần).`,
  hints: ['Nói rõ việc gia đình sẽ làm hôm nay: dọn cỏ, đắp đất, sửa bia.', 'Cảm ơn những người đã trông nom nghĩa trang quanh năm.'] },

{ id: 'p17', title: 'Văn khấn tại mộ ông bà (tảo mộ)', loc: 'gia_tien', purposes: ['binh_an'], holiday: 'thanh-minh', src: 'Văn khấn cổ truyền Việt Nam', 
  tips: ['Trong lúc chờ tuần hương ở nơi thờ Thần linh, cả nhà đi thắp hương lên các ngôi mộ của gia đình rồi đứng trước mộ khấn.', 'Khấn xong, đợi khoảng 2/3 tuần hương thì lễ tạ, rồi về nhà làm lễ gia thần, gia tiên.'],
  trad: `{{nam_mo}}! (3 lần)

Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy {{huong_linh|hương linh}} ông bà, tổ tiên họ [HỌ] đang yên nghỉ nơi đây.

Hôm nay là [NGÀY_ÂM_LỊCH] năm [NĂM_ÂM_LỊCH], nhân tiết Thanh minh.
${PROFILE_LINES}

Chúng con và toàn thể gia đình con cháu, nhờ công ơn {{vong_cuc}}, nền đức cao dày, gây dựng cơ nghiệp của tổ tiên, chạnh lòng nghĩ đến {{am_phan}} ở nơi hoang vắng, tín chủ con thành tâm sắm lễ, quả cau lá trầu, hương hoa trà quả, thắp nén tâm hương kính dâng trước mộ, kính mời chân linh lai lâm hiến hưởng.

Chúng con xin phép được sửa sang phần mộ, bồi xa bồi thổ cho được dày bền, tu sửa minh đường hậu quỷ cho thêm vững chắc. Nhờ ơn Phật Thánh phù trì, đội đức trời che đất chở, cảm niệm Thần linh phù độ, khiến cho được chữ bình an, âm siêu dương thái.

Con cháu chúng con phát nguyện tích đức tu nhân, làm duyên làm phúc, giúp đỡ cô nhi quả phụ, tế bần cứu nạn, hiếu thuận tông nhân, để lấy phúc này hướng về tiên tổ.

Cúi xin linh thiêng chứng giám, thụ hưởng lễ vật, phù hộ độ trì con cháu, qua lại soi xét cửa nhà. Che tai cứu nạn, ban tài tiếp lộc, điều lành mang đến, điều dữ xua đi. Độ cho gia đạo hưng long, quế hòe tươi tốt, cháu con vinh hưởng lộc trời, già trẻ nhuần ơn Phật Thánh.

Chúng con {{le_bac}}, cúi xin chứng giám.

Nam mô A Di Đà Phật! (3 lần)`,
  modern: `Nam mô A Di Đà Phật (3 lần).

Con kính lạy ông bà tổ tiên họ [HỌ] đang yên nghỉ nơi đây.

Con là [HỌ_TÊN], ở tại [ĐỊA_CHỈ].

Hôm nay là [NGÀY_ÂM_LỊCH] năm [NĂM_ÂM_LỊCH], tiết Thanh minh, con cháu về thăm, dọn cỏ, sửa sang mộ phần cho ông bà.

[TÂM_NGUYỆN]

Mong ông bà yên nghỉ. Con cháu sẽ luôn nhớ về cội nguồn và sống tử tế để ông bà yên lòng.

Nam mô A Di Đà Phật (3 lần).`,
  hints: ['Kể cho ông bà nghe về cuộc sống của các con cháu hiện nay.', 'Nhắc một bài học ông bà để lại mà bạn vẫn giữ.'] },

{ id: 'p13', title: 'Văn khấn Giao thừa trong nhà', loc: 'gia_tien', purposes: ['binh_an'], holiday: 'giao-thua', src: 'Văn khấn cổ truyền Việt Nam', 
  tips: ['Cúng sau lễ Giao thừa ngoài trời, tại bàn thờ gia tiên trong nhà.', 'Lễ gồm hương hoa, mâm ngũ quả, bánh chưng/bánh tét, mâm cỗ Tết tinh khiết.'],
  trad: `{{nam_mo}}! (3 lần)

Kính lạy Đức Đương lai hạ sinh {{di_lac}}.
Kính lạy {{hoang_thien}} chư vị {{ton_than}}.
Kính lạy ngài {{thanh_hoang|Bản cảnh Thành hoàng}} chư vị Đại Vương.
Kính lạy ngài Bản xứ Thần linh {{tho_dia}}, ngài Định phúc {{tao_quan}}, các ngài Địa chúa {{long_mach}} Tôn thần và tất cả các Thần linh cai quản trong khu vực này.
Kính lạy các cụ Tổ tiên nội ngoại họ [HỌ], chư vị Tiên linh.

Nay là giờ phút Giao thừa năm [NĂM_ÂM_LỊCH] sang năm [NĂM_MỚI].
${PROFILE_LINES}

Phút Giao thừa vừa tới, nay theo vận luật, {{tong_cuu}}, giờ Tý đầu xuân, đón mừng {{nguyen_dan}}. Chúng con thành tâm sửa biện hương hoa vật phẩm, nghi lễ cung trần, dâng lên trước án, cúng dâng Phật Thánh, dâng hiến Tôn thần, đốt nén tâm hương, dốc lòng bái thỉnh.

Chúng con kính mời ngài Bản cảnh Thành hoàng chư vị Đại Vương, ngài Bản xứ Thần linh Thổ địa, ngài Định phúc Táo quân, ngài Phúc đức chính thần, các ngài Ngũ phương, Ngũ thổ, Long mạch Tài thần, ngài Bản gia Táo quân và tất cả các Thần linh cai quản trong khu vực này. Cúi xin giáng lâm trước án, thụ hưởng lễ vật.

Chúng con lại kính mời các cụ Tiên linh {{cao_tang}}, Bá thúc Huynh đệ, Cô di Tỷ muội, nội ngoại tộc chư vị Hương linh, cúi xin giáng về linh sàng hâm hưởng lễ vật.

Chúng con lại kính mời các vị vong linh {{tien_chu}}, y thảo phụ mộc ở trong đất này, nhân tiết Giao thừa, giáng lâm trước án, chiêm ngưỡng Tôn thần, thụ hưởng lễ vật.

Nguyện cho chúng con: {{minh_nien}}, trú dạ cát tường. Độ cho chúng con mọi duyên thuận lợi, công việc hanh thông. Người người được chữ bình an, tháng ngày được hưởng phần lợi lộc. {{am_phu}}, sở nguyện tòng tâm. Bốn mùa không hạn ách nào xâm, tám tiết có điềm lành tiếp ứng.

Dãi tấm lòng thành, cúi xin chứng giám.

Cẩn cáo!`,
  modern: `Nam mô A Di Đà Phật (3 lần).

Con kính lạy các vị thần linh trong nhà cùng ông bà tổ tiên nội ngoại họ [HỌ].

Con là [HỌ_TÊN], tuổi [TUỔI_CAN_CHI], ở tại [ĐỊA_CHỈ].

Phút Giao thừa năm [NĂM_ÂM_LỊCH] sang năm [NĂM_MỚI] đã đến. Cả nhà con quây quần, kính mời ông bà tổ tiên về đón năm mới cùng con cháu.

[TÂM_NGUYỆN]

Con mong năm mới cả nhà mạnh khỏe, bình an, yêu thương nhau. Kính mong ông bà chứng giám.

Nam mô A Di Đà Phật (3 lần).`,
  hints: ['Gửi lời chúc năm mới cho từng người trong nhà.', 'Nói với ông bà một dự định lớn của gia đình trong năm tới.'] },

{ id: 'p14', title: 'Văn khấn lễ Tất niên', loc: 'gia_tien', purposes: ['binh_an', 'ta_le'], holiday: 'giao-thua', src: 'Văn khấn cổ truyền Việt Nam', 
  tips: ['Lễ Tất niên cúng vào chiều ngày cuối năm (29 hoặc 30 tháng Chạp), trước bữa cơm sum họp cuối năm.', 'Mâm cỗ Tất niên thịnh soạn hơn ngày thường; nên lau dọn bàn thờ sạch sẽ từ trước.'],
  trad: `{{nam_mo}}! (3 lần)

Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy {{hoang_thien}} chư vị {{ton_than}}.
Con kính lạy ngài {{thai_tue}}.
Con kính lạy các ngài {{thanh_hoang|Bản cảnh Thành hoàng}} chư vị Đại Vương.
Con kính lạy các ngài Ngũ phương, Ngũ thổ, {{long_mach}}, Tài thần, Bản gia {{tao_quan}} cùng tất cả các vị Thần linh cai quản trong xứ này.
Con kính lạy chư gia {{cao_tang}}, Tiên linh nội ngoại họ [HỌ].

Hôm nay là [NGÀY_ÂM_LỊCH] năm [NĂM_ÂM_LỊCH].
${PROFILE_LINES}

Trước án kính cẩn thưa trình:
Đông tàn sắp hết, năm kiệt tháng cùng.
Xuân tiết gần kề, minh niên sắp tới.

Hôm nay chúng con cùng toàn thể gia quyến sắm sanh phẩm vật hương hoa, cơm canh thịnh soạn, sửa lễ Tất niên, dâng cúng Thiên địa Tôn thần, phụng hiến tổ tiên, truy niệm chư linh. Theo như thường lệ {{tue_tru}}, cúi xin chư vị Tôn thần, liệt vị gia tiên, bản xứ tiền hậu chư vị hương linh giáng lâm án tọa, phủ thùy chứng giám, thụ hưởng lễ vật, phù hộ cho toàn gia lớn bé trẻ già bình an thịnh vượng, luôn luôn mạnh khỏe, mọi sự bình an, vạn sự tốt lành, gia đình hòa thuận.

Nam mô A Di Đà Phật! (3 lần)`,
  modern: `Nam mô A Di Đà Phật (3 lần).

Con kính lạy các vị thần linh cùng ông bà tổ tiên nội ngoại họ [HỌ].

Con là [HỌ_TÊN], tuổi [TUỔI_CAN_CHI], ở tại [ĐỊA_CHỈ].

Hôm nay là [NGÀY_ÂM_LỊCH] năm [NĂM_ÂM_LỊCH], ngày cuối năm. Cả nhà con sum họp bên mâm cơm Tất niên, kính mời ông bà về cùng con cháu khép lại một năm.

[TÂM_NGUYỆN]

Con cảm ơn ông bà đã phù hộ gia đình qua một năm. Kính mong ông bà chứng giám.

Nam mô A Di Đà Phật (3 lần).`,
  hints: ['Điểm lại ba điều đáng nhớ của gia đình trong năm.', 'Nói lời cảm ơn tới người đã vất vả nhất nhà trong năm qua.'] },

{ id: 'p15', title: 'Văn khấn lễ tạ năm mới (hóa vàng)', loc: 'gia_tien', purposes: ['ta_le'], holiday: 'tet', at: [3, 1], src: 'Văn khấn cổ truyền Việt Nam', 
  tips: ['Lễ tạ năm mới (hóa vàng) làm vào mồng 3 Tết hoặc ngày Khai hạ mồng 7 Tết, khi kết thúc Tết.', 'Hóa vàng ở nơi an toàn, có chậu đựng tro; dùng vàng mã vừa phải để tránh lãng phí và khói bụi.'],
  trad: `{{nam_mo}}! (3 lần)

Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy {{hoang_thien}} chư vị {{ton_than}}.
Con kính lạy ngài Đương niên, ngài {{thanh_hoang|Bản cảnh Thành hoàng}}, các ngài {{tho_dia}}, {{tao_quan}}, {{long_mach}} Tôn thần.
Con kính lạy các cụ {{gia_tien}}, nội ngoại Tiên linh.

${PROFILE_LINES}

Hôm nay là [NGÀY_ÂM_LỊCH] năm [NĂM_ÂM_LỊCH], tín chủ con thành tâm sắp sửa hương hoa, nước quả, kim ngân vàng bạc, phẩm vật trà tửu dâng lên trước án, kính cẩn thưa trình:

Tiệc xuân đã mãn, {{nguyen_dan}} đã qua, nay xin thiêu hóa kim ngân, lễ tạ Tôn thần, rước tiễn Tiên linh trở về âm giới.

Kính xin phù hộ độ trì cho con cháu được chữ bình an, gia đạo hưng long thịnh vượng.

Chúng con {{le_bac}}, nhất tâm kính lễ, cúi xin {{phu_ho}}.

Nam mô A Di Đà Phật! (3 lần)`,
  modern: `Nam mô A Di Đà Phật (3 lần).

Con kính lạy các vị thần linh cùng ông bà tổ tiên nội ngoại.

Con là [HỌ_TÊN], tuổi [TUỔI_CAN_CHI], ở tại [ĐỊA_CHỈ].

Hôm nay là [NGÀY_ÂM_LỊCH] năm [NĂM_ÂM_LỊCH]. Những ngày Tết đã qua, con cháu làm lễ tạ, kính tiễn ông bà tổ tiên.

[TÂM_NGUYỆN]

Con cảm ơn ông bà đã về đón Tết cùng gia đình. Mong ông bà phù hộ cả nhà một năm bình an.

Nam mô A Di Đà Phật (3 lần).`,
  hints: ['Nói một việc bạn sẽ bắt đầu ngay khi đi làm, đi học lại sau Tết.'] },

{ id: 'p16', title: 'Văn khấn cúng chúng sinh (Rằm tháng Bảy)', loc: 'gia_tien', purposes: ['binh_an'], holiday: 'vu-lan', src: 'Văn khấn cổ truyền Việt Nam', 
  tips: ['Bày lễ và cúng ngoài trời (sân, trước cửa), không cúng trong nhà. Thường cúng vào buổi chiều.', 'Lễ vật: cháo trắng, bỏng ngô, bánh đa, khoai luộc, kẹo bánh, gạo muối. Sau lễ rải gạo muối, chia bánh kẹo cho trẻ em.'],
  trad: `{{nam_mo}}! (3 lần)

Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con lạy Đức Phật Di Đà.
Con lạy Bồ Tát Quan Âm.
Con lạy Táo phủ Thần quân chính thần.

Tiết tháng Bảy sắp thu phân,
Ngày Rằm {{xa_toi}} hải hà.
Âm cung mở cửa ngục ra,
Vong linh không cửa không nhà,
Đại Thánh Khảo giáo, A Nan Đà Tôn giả
Tiếp chúng sinh không mả, không mồ bốn phương.
Gốc cây xó chợ đầu đường,
Không nơi nương tựa đêm ngày lang thang.
Quanh năm đói rét cơ hàn,
Không manh áo mỏng che làn heo may.
Cô hồn Nam Bắc Đông Tây,
Trẻ già trai gái về đây hợp đoàn.
Dù rằng chết uổng, chết oan,
Chết vì nghiện hút, chết tham làm giàu,
Chết tai nạn, chết ốm đau,
Chết đâm chết chém, đánh nhau tiền tình,
Chết bom đạn, chết đao binh,
Chết vì chó dại, chết đuối, chết vì sinh sản giống nòi,
Chết vì sét đánh giữa trời.
Nay nghe tín chủ thỉnh mời,
Lai lâm nhận hưởng mọi lời trước sau.
Cơm canh cháo nẻ trầu cau,
Tiền vàng quần áo đủ màu đỏ xanh.
Gạo muối quả thực hoa đăng,
Mang theo một chút để dành ngày mai.
Phù hộ tín chủ lộc tài,
An khang thịnh vượng hòa hài gia trung.
Nhớ ngày xá tội vong nhân,
Lại về tín chủ thành tâm thỉnh mời.
Bây giờ nhận hưởng xong rồi,
Dắt nhau già trẻ về nơi âm phần.
Tín chủ thiêu hóa kim ngân,
Cùng với quần áo đã được phân chia.

Kính cáo Tôn thần chứng minh công đức cho tín chủ con:
${PROFILE_LINES}

Nam mô A Di Đà Phật! (3 lần)`,
  modern: `Nam mô A Di Đà Phật (3 lần).

Con kính lạy Đức Phật, Bồ Tát Quan Âm và Táo quân.

Con là [HỌ_TÊN], ở tại [ĐỊA_CHỈ].

Hôm nay là [NGÀY_ÂM_LỊCH] năm [NĂM_ÂM_LỊCH], ngày xá tội vong nhân. Con bày chút cháo, gạo muối, bánh trái, xin mời những vong linh không nơi nương tựa về nhận chút lòng thành.

[TÂM_NGUYỆN]

Mong các vong linh được no ấm, sớm siêu thoát. Con nguyện sống từ bi, biết sẻ chia với người khó khăn.

Nam mô A Di Đà Phật (3 lần).`,
  hints: ['Lễ cúng chúng sinh là để bố thí: có thể nguyện làm thêm một việc thiện, như góp quỹ từ thiện.'] },

{ id: 'p18', title: 'Văn khấn cầu bình an, tài lộc ở ban Tam Bảo', loc: 'chua', purposes: ['binh_an', 'tai_loc', 'cong_danh'], src: 'Văn khấn cổ truyền Việt Nam', 
  tips: ['Dâng lễ chay ở ban Tam Bảo: hương, hoa, quả, phẩm oản. Nếu viết sớ, đặt sớ trên mâm lễ.', 'Đạo Phật đề cao tu tâm; lời cầu tài lộc nên đi cùng nguyện làm ăn chân chính, sống thiện lành.'],
  trad: `{{nam_mo}}! (3 lần)

Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con xin thành tâm kính lạy chư vị Bồ Tát, chư Hiền Thánh Tăng, Hộ pháp Thiện thần, {{thien_long}}.

${PROFILE_LINES}

Hôm nay là [NGÀY_ÂM_LỊCH] năm [NĂM_ÂM_LỊCH], tín chủ con thành tâm dâng hương hoa, phẩm oản lên cửa mười phương thường trụ {{tam_bao}}.

Tín chủ con thành tâm kính lễ:
Đức Phật A Di Đà, giáo chủ cõi Cực Lạc phương Tây.
Đức Phật Thích Ca Mâu Ni, giáo chủ cõi Sa Bà.
Đức Phật Dược Sư Lưu Ly, giáo chủ cõi phương Đông.
Đức Thiên thủ Thiên nhãn, Ngũ bách danh tầm thanh cứu khổ cứu nạn, linh cảm Quán Thế Âm Bồ Tát.

Kính lạy Hộ pháp Thiên thần, chư thiện Bồ Tát, kính xin chư vị rủ lòng từ bi, phù hộ độ trì cho con, nguyện được công danh, tài lộc, bình an. Nguyện xin chư vị chứng giám lễ bạc tâm thành, cho con được tai qua nạn khỏi, điều lành đem đến, điều dữ tiêu tan, phát lộc phát tài, gia trung mạnh khỏe, trên dưới thuận hòa, an khang thịnh vượng.

Chúng con người phàm trần tục, lầm lỗi còn nhiều. Cúi mong Phật, Thánh từ bi đại xá cho con và gia đình được tai qua nạn khỏi, mọi sự tốt lành, sở cầu như ý, sở nguyện tòng tâm.

Tín chủ con {{le_bac}}, cúi xin được {{phu_ho}}.

Nam mô A Di Đà Phật! (3 lần)`,
  modern: `Nam mô A Di Đà Phật (3 lần).

Con kính lạy chư Phật, chư vị Bồ Tát.

Con là [HỌ_TÊN], tuổi [TUỔI_CAN_CHI], ở tại [ĐỊA_CHỈ].

Hôm nay là [NGÀY_ÂM_LỊCH] năm [NĂM_ÂM_LỊCH], con đến chùa dâng hương, mong tâm được an, việc được thuận.

[TÂM_NGUYỆN]

Con xin nhận những lỗi lầm của mình và nguyện làm ăn chân chính, sống thiện lành. Kính mong chư Phật chứng giám.

Nam mô A Di Đà Phật (3 lần).`,
  hints: ['Nêu cụ thể điều bạn đang cần: sức khỏe, công việc, một kỳ thi.', 'Đi kèm lời cầu là một lời hứa hành động của chính bạn.'] }
];

/* lunar: [ngày, tháng] | term: kinh độ mặt trời | special */
const holidays = [
{ id: 'tet', name: 'Tết Nguyên Đán', lunar: [1, 1], tagline: 'Khởi đầu năm mới, sum vầy và tri ân tổ tiên',
  origin: 'Tết Nguyên Đán là thời khắc chuyển giao năm cũ sang năm mới theo âm lịch, gắn với nhịp mùa vụ của cư dân nông nghiệp lúa nước. Đây là dịp lớn nhất trong năm để gia đình đoàn tụ, tưởng nhớ tổ tiên, gác lại chuyện cũ và chúc nhau những điều tốt đẹp.',
  customs: {
    N: ['Gói bánh chưng, chơi cây đào, cây quất.', 'Mâm ngũ quả thường có chuối xanh, bưởi, quất, hồng, phật thủ.', 'Mùng 1 Tết cha, mùng 2 Tết mẹ, mùng 3 Tết thầy. Coi trọng việc “xông đất” đầu năm.'],
    C: ['Gói bánh tét hoặc bánh chưng, chơi mai vàng hoặc đào.', 'Mâm cỗ có dưa món, tré, nem chua, thịt heo ngâm mắm.', 'Cúng Tất niên chu đáo, cả họ cùng dâng hương nhà thờ tộc.'],
    S: ['Gói bánh tét, chưng mai vàng, cúc, vạn thọ.', 'Mâm ngũ quả “cầu vừa đủ xài”: mãng cầu, dừa, đu đủ, xoài.', 'Món Tết: thịt kho hột vịt, canh khổ qua nhồi thịt (mong “cái khổ qua đi”), dưa giá.'] },
  why: [
    ['Tại sao có tục “xông đất”?', 'Người đầu tiên bước vào nhà sau Giao thừa được tin là mang lại không khí cho cả năm. Ý nghĩa thực tế: mời người vui vẻ, hợp ý đến chúc Tết để mở đầu năm mới thân tình.'],
    ['Tại sao lì xì đựng trong phong bao đỏ?', 'Màu đỏ tượng trưng may mắn. Tiền mừng tuổi là lời chúc trẻ lớn khôn, người già mạnh khỏe; giá trị nằm ở lời chúc, không ở mệnh giá.'],
    ['Tại sao miền Nam ít bày chuối trong mâm ngũ quả?', 'Chữ “chuối” gần âm với “chúi” (đổ nhào) nên một số gia đình tránh. Đây là chơi chữ dân gian, không phải quy định bắt buộc.']],
  taboos: [
    ['Tránh cãi vã, nói lời nặng nề ngày đầu năm', 'Giữ không khí hòa thuận khi cả nhà sum họp.'],
    ['Trao lì xì tận tay, không bình phẩm mệnh giá', 'Lì xì là lời chúc, so sánh dễ làm người nhận khó xử.'],
    ['Đốt vàng mã vừa phải, đúng nơi quy định', 'Tránh lãng phí, ô nhiễm và nguy cơ cháy nổ.']],
  prayers: ['p09', 'p15', 'p01'] },

{ id: 'via-than-tai', name: 'Vía Thần Tài', lunar: [10, 1], tagline: 'Cầu một năm làm ăn hanh thông, chân chính',
  origin: 'Theo tín ngưỡng dân gian, mùng 10 tháng Giêng là ngày vía (ngày sinh) của Thần Tài. Người buôn bán, kinh doanh dâng lễ tạ ơn và cầu mong một năm làm ăn thuận lợi.',
  customs: {
    N: ['Thắp hương bàn thờ Thần Tài - Thổ Địa với xôi, gà luộc, hoa quả.', 'Những năm gần đây có thêm tục mua vàng lấy may.'],
    C: ['Cúng tại cửa hàng, nhà buôn; mâm cúng giản dị với hoa quả, bánh trái.', 'Ít phổ biến tục mua vàng hơn hai miền còn lại.'],
    S: ['Phổ biến nhất cả nước. Mâm cúng thường có heo quay, tôm luộc, cua, trứng vịt.', 'Bàn thờ Ông Địa - Thần Tài đặt sát đất, quay ra cửa chính.'] },
  why: [
    ['Tại sao lại mua vàng ngày Vía Thần Tài?', 'Đây là tập quán mới hình thành gần đây, lan rộng nhờ kinh doanh vàng bạc. Tín ngưỡng không bắt buộc mua vàng; chỉ nên mua vừa khả năng.'],
    ['Tại sao bàn thờ Thần Tài đặt dưới đất?', 'Thần Tài thường được thờ cùng Thổ Địa, vị thần cai quản đất đai, nên đặt sát mặt đất, nơi “gần đất” nhất.']],
  taboos: [
    ['Không chen lấn, vay mượn để mua vàng', 'Mục đích là cầu may, không nên tạo áp lực tài chính.'],
    ['Giữ bàn thờ sạch, không để đồ lộn xộn', 'Sự ngăn nắp thể hiện lòng thành.']],
  prayers: ['p03', 'p02'] },

{ id: 'ram-thang-gieng', name: 'Rằm tháng Giêng', lunar: [15, 1], tagline: 'Tết Nguyên Tiêu, đi chùa cầu an đầu năm',
  origin: 'Rằm tháng Giêng là ngày trăng tròn đầu tiên của năm, còn gọi là Tết Nguyên Tiêu hay Tết Thượng Nguyên. Dân gian có câu “Lễ Phật quanh năm không bằng ngày Rằm tháng Giêng”.',
  customs: {
    N: ['Đi chùa lễ Phật, cầu an đầu năm.', 'Cúng gia tiên với mâm cỗ chay hoặc mặn.'],
    C: ['Hội An tổ chức Lễ hội Nguyên Tiêu với đèn lồng, hoa đăng.', 'Gia đình làm mâm cơm cúng tổ tiên.'],
    S: ['Người Hoa ở Chợ Lớn tổ chức lễ hội Nguyên Tiêu, rước đèn, múa lân.', 'Viếng chùa Bà Thiên Hậu, chùa Ngọc Hoàng.'] },
  why: [
    ['Tại sao Rằm tháng Giêng được coi trọng?', 'Đây là Rằm mở đầu chu kỳ một năm. Lễ đầu năm mang tâm thế khởi đầu, đặt mong ước cho cả năm.'],
    ['Có bắt buộc “dâng sao giải hạn”?', 'Không. Đây là tập quán dân gian, không thuộc giáo lý Phật giáo. Nếu tham gia, hãy tìm hiểu kỹ và tránh chi phí lớn.']],
  taboos: [
    ['Không cài tiền lẻ lên tượng, nhét tiền vào tay tượng', 'Làm mất trang nghiêm. Hãy bỏ vào hòm công đức.'],
    ['Ăn mặc kín đáo, nói nhỏ trong chánh điện', 'Tôn trọng không gian thờ tự và người đang lễ.']],
  prayers: ['p04', 'p18', 'p01'] },

{ id: 'han-thuc', name: 'Tết Hàn Thực', lunar: [3, 3], tagline: 'Tết bánh trôi, bánh chay',
  origin: 'Hàn thực nghĩa là “ăn đồ lạnh”, bắt nguồn từ tích Giới Tử Thôi bên Trung Hoa. Khi vào Việt Nam, ngày này được Việt hóa thành Tết bánh trôi, bánh chay, dâng lên tổ tiên.',
  customs: {
    N: ['Rất phổ biến: nặn bánh trôi (nhân đường phên) và bánh chay (nhân đậu xanh, chan nước đường).', 'Bày bánh lên bàn thờ trước khi cả nhà thưởng thức.'],
    C: ['Ít phổ biến hơn; một số gia đình làm bánh trôi cúng tổ tiên.'],
    S: ['Ít người Việt duy trì; cộng đồng người Hoa vẫn giữ tục này.'] },
  why: [
    ['Tại sao làm bánh trôi?', 'Viên bánh tròn, trắng gợi sự tròn đầy, đoàn viên. Một số nơi gắn bánh trôi với tích Âu Cơ sinh trăm trứng.'],
    ['Có cần kiêng nấu lửa?', 'Không. Tục kiêng lửa là của Trung Hoa xưa; người Việt chỉ giữ phần làm bánh cúng.']],
  taboos: [['Không ăn quá nhiều bánh nếp', 'Bánh nếp khó tiêu, nhất là với trẻ nhỏ và người lớn tuổi.']],
  prayers: ['p01'] },

{ id: 'gio-to', name: 'Giỗ Tổ Hùng Vương', lunar: [10, 3], tagline: 'Uống nước nhớ nguồn',
  origin: 'Ngày tưởng nhớ các Vua Hùng, những người có công dựng nước. Đây là ngày nghỉ lễ quốc gia; lễ chính diễn ra tại Đền Hùng (Phú Thọ). “Dù ai đi ngược về xuôi, nhớ ngày Giỗ Tổ mùng Mười tháng Ba.”',
  customs: {
    N: ['Hành hương về Đền Hùng, dâng bánh chưng, bánh giầy.', 'Gia đình thắp hương gia tiên, nhớ về cội nguồn.'],
    C: ['Lễ dâng hương tại các đền thờ Vua Hùng ở địa phương.'],
    S: ['Lễ dâng hương tại Đền Hùng ở Thảo Cầm Viên và Công viên Lịch sử - Văn hóa Dân tộc (TP.HCM).'] },
  why: [['Tại sao dâng bánh chưng, bánh giầy?', 'Theo tích Lang Liêu: bánh chưng vuông tượng trưng Đất, bánh giầy tròn tượng trưng Trời, thể hiện lòng biết ơn trời đất, tổ tiên.']],
  taboos: [['Hành hương không chen lấn, xả rác', 'Lễ hội rất đông; giữ trật tự là cách tôn kính tổ tiên.']],
  prayers: ['p01'] },

{ id: 'thanh-minh', name: 'Tết Thanh Minh', term: 15, tagline: 'Tảo mộ, sửa sang phần mộ ông bà',
  origin: 'Thanh Minh là một tiết khí trong năm, khi trời trong sáng. Con cháu đi tảo mộ: dọn cỏ, đắp đất, thắp hương cho ông bà tổ tiên. Truyện Kiều có câu “Thanh minh trong tiết tháng Ba, lễ là tảo mộ, hội là đạp thanh”.',
  customs: {
    N: ['Cả họ cùng đi tảo mộ trong tháng Ba âm lịch.', 'Mang theo hương, hoa, quả, chổi, cuốc để sửa sang mộ.'],
    C: ['Tảo mộ phổ biến hơn vào tháng Chạp (cuối năm) trước Tết.', 'Một số gia đình vẫn đi tảo mộ dịp Thanh Minh.'],
    S: ['Người Hoa tảo mộ đúng dịp Thanh Minh.', 'Người Việt phần lớn tảo mộ vào cuối năm, trước Tết.'] },
  why: [['Tại sao ngày Thanh Minh không cố định theo âm lịch?', 'Thanh Minh là tiết khí, tính theo vị trí Mặt Trời (kinh độ 15°), nên rơi vào khoảng 4–5/4 dương lịch, còn ngày âm thay đổi mỗi năm.']],
  taboos: [
    ['Không đốt vàng mã gần cỏ khô', 'Nghĩa trang nhiều cỏ khô, rất dễ cháy lan.'],
    ['Thu gom rác, túi nilon mang về', 'Giữ nơi an nghỉ của người đã khuất sạch sẽ.']],
  prayers: ['p12', 'p17'] },

{ id: 'phat-dan', name: 'Lễ Phật Đản', lunar: [15, 4], tagline: 'Mừng ngày Đức Phật đản sinh',
  origin: 'Lễ kỷ niệm ngày đản sinh của Đức Phật Thích Ca Mâu Ni. Đây là dịp Phật tử hướng về lời dạy từ bi, trí tuệ, làm việc thiện và tu tâm.',
  customs: {
    N: ['Các chùa treo cờ, tổ chức lễ tắm Phật, rước kiệu.', 'Nhiều gia đình ăn chay, đi chùa.'],
    C: ['Huế có diễu hành xe hoa, thả hoa đăng trên sông Hương.'],
    S: ['Rước đèn, xe hoa; nhiều chùa phát cơm chay miễn phí.'] },
  why: [
    ['Lễ tắm Phật có ý nghĩa gì?', 'Theo truyền thuyết, khi Thái tử đản sinh có chín rồng phun nước tắm cho Ngài. Nghi thức này nhắc người dự lễ gột rửa tâm mình.'],
    ['Phóng sinh thế nào cho đúng?', 'Phóng sinh xuất phát từ lòng từ bi. Tránh mua chim, cá bị bắt sẵn để thả (tạo vòng bắt - thả), chọn loài bản địa và thả đúng môi trường sống.']],
  taboos: [['Không đi ngang trước mặt người đang lễ', 'Đi phía sau, giữ yên lặng để không làm phiền người khác.']],
  prayers: ['p04'] },

{ id: 'doan-ngo', name: 'Tết Đoan Ngọ', lunar: [5, 5], tagline: 'Tết diệt sâu bọ giữa năm',
  origin: 'Đoan Ngọ rơi vào giữa năm, thời điểm nắng nóng, sâu bệnh phát triển. Dân gian gọi là Tết diệt sâu bọ, mong cơ thể và mùa màng khỏe mạnh.',
  customs: {
    N: ['Sáng sớm ăn rượu nếp, hoa quả chua (mận, vải, dưa hấu).', 'Cúng gia tiên trước khi cả nhà ăn.'],
    C: ['Ăn bánh ú tro, chè kê, rượu nếp.'],
    S: ['Cúng bánh ú, chè trôi nước, trái cây.', 'Một số nơi hái lá thuốc vào giờ Ngọ.'] },
  why: [
    ['Tại sao gọi là “diệt sâu bọ”?', 'Quan niệm dân gian cho rằng đồ chua và rượu nếp giúp “diệt sâu” trong người. Đây là tập quán, không thay được thuốc tẩy giun.'],
    ['Tại sao hái lá thuốc giờ Ngọ?', 'Giờ Ngọ (11h–13h) nắng mạnh nhất; dân gian tin lá thuốc hái lúc này tốt nhất.']],
  taboos: [['Không cho trẻ ăn nhiều rượu nếp', 'Rượu nếp có cồn, không phù hợp với trẻ nhỏ.']],
  prayers: ['p01'] },

{ id: 'vu-lan', name: 'Lễ Vu Lan - Rằm tháng Bảy', lunar: [15, 7], tagline: 'Mùa báo hiếu và xá tội vong nhân',
  origin: 'Lễ Vu Lan bắt nguồn từ tích Mục Kiền Liên cứu mẹ trong Phật giáo, là mùa báo hiếu cha mẹ. Dân gian cũng coi Rằm tháng Bảy là ngày “xá tội vong nhân”, cúng thí thực cho những vong linh không nơi nương tựa.',
  customs: {
    N: ['Cúng gia tiên trong nhà, cúng chúng sinh ngoài trời.', 'Lễ Vu Lan ở chùa, cài bông hồng lên áo.'],
    C: ['Cúng cô hồn trước nhà, rải gạo muối, cháo trắng.'],
    S: ['Cúng cô hồn rất phổ biến ở cửa hàng; trẻ em và người qua đường “giật cô hồn” lấy lộc.'] },
  why: [
    ['Bông hồng cài áo có ý nghĩa gì?', 'Từ bài viết “Bông hồng cài áo” của Thiền sư Thích Nhất Hạnh: cài hoa hồng đỏ khi còn mẹ, hoa trắng khi mẹ đã mất.'],
    ['Tại sao cúng chúng sinh ngoài trời?', 'Lễ dành cho vong linh không nơi nương tựa nên không đặt trong nhà, thể hiện lòng từ bi với người không có ai thờ cúng.']],
  taboos: [
    ['“Giật cô hồn” văn minh, không chen lấn', 'Nhường trẻ nhỏ, người già; không giành giật gây xô xát.'],
    ['Kiêng mua nhà, cưới hỏi tháng Bảy là tùy quan niệm', 'Đây là quan niệm dân gian, không phải quy định. Gia đình tự quyết định.']],
  prayers: ['p10', 'p16', 'p04'] },

{ id: 'trung-thu', name: 'Tết Trung Thu', lunar: [15, 8], tagline: 'Tết đoàn viên, Tết thiếu nhi',
  origin: 'Trung Thu là đêm trăng tròn và sáng nhất năm. Xưa là dịp người nông dân nghỉ ngơi sau mùa vụ, ngắm trăng đoán thời tiết; nay là Tết của thiếu nhi và dịp gia đình đoàn viên.',
  customs: {
    N: ['Bày mâm cỗ trông trăng, bánh nướng, bánh dẻo; trẻ em rước đèn ông sao, phá cỗ.', 'Phố Hàng Mã (Hà Nội) rực rỡ đồ chơi Trung Thu.'],
    C: ['Hội An, Huế treo đèn lồng, tổ chức đêm hội trăng rằm.'],
    S: ['Rước đèn lồng, đèn kéo quân; khu Chợ Lớn có phố lồng đèn.'] },
  why: [
    ['Tại sao gọi là Tết trông trăng?', 'Trăng Rằm tháng Tám tròn và sáng nhất. Người xưa ngắm màu trăng để đoán mùa màng năm sau.'],
    ['Tại sao tỉa bưởi thành chó bông?', 'Đây là nghệ thuật trang trí mâm cỗ dân gian, làm trẻ em thích thú khi phá cỗ.']],
  taboos: [['Cẩn thận với đèn nến', 'Đèn giấy dễ cháy; nên chọn đèn an toàn cho trẻ.']],
  prayers: ['p01'] },

{ id: 'ha-nguyen', name: 'Tết Hạ Nguyên', lunar: [15, 10], tagline: 'Rằm tháng Mười, dâng cơm gạo mới',
  origin: 'Rằm tháng Mười là Tết Hạ Nguyên, một trong ba ngày Rằm lớn (cùng Thượng Nguyên và Trung Nguyên). Đây cũng là mùa gặt xong; nhiều nơi dâng cơm gạo mới lên tổ tiên để tạ ơn trời đất.',
  customs: {
    N: ['Một số làng cúng Tết cơm mới vào mùng 10 tháng Mười, dâng cốm, xôi gạo mới.'],
    C: ['Lễ cúng cơm mới tạ ơn mùa màng.'],
    S: ['Ít phổ biến; chủ yếu đi chùa, cúng Rằm như thường lệ.'] },
  why: [['Tại sao dâng gạo mới lên tổ tiên trước khi ăn?', 'Thể hiện lòng biết ơn: hạt gạo đầu mùa được dâng lên trời đất, tổ tiên trước rồi con cháu mới dùng.']],
  taboos: [['Không lãng phí cơm gạo', 'Lễ cơm mới nhắc về sự quý trọng hạt gạo.']],
  prayers: ['p01'] },

{ id: 'ong-tao', name: 'Tết Ông Công Ông Táo', lunar: [23, 12], tagline: 'Tiễn Táo Quân về trời, khép lại năm cũ',
  origin: 'Nghi lễ tiễn ba vị Thần Bếp cưỡi cá chép hóa rồng lên thiên đình báo cáo việc bếp núc, nếp sống gia đình với Ngọc Hoàng; là dịp dọn dẹp nhà cửa, khép lại năm cũ.',
  customs: {
    N: ['Cúng trước 12h trưa ngày 23.', 'Chuẩn bị cá chép sống để phóng sinh.', 'Cỗ mặn có gà luộc, bánh chưng, xôi gấc.'],
    C: ['Dâng thêm ngựa giấy có yên cương.', 'Dọn dẹp bàn thờ, thay cát lư hương sau lễ cúng.'],
    S: ['Cúng vào buổi tối (20h–23h) sau khi gia đình đã nấu nướng xong.', 'Lễ vật đặc trưng có đĩa kẹo thèo lèo (mè đen, đậu phộng).'] },
  why: [
    ['Tại sao thả cá chép?', 'Gắn với tích “Cá chép vượt Vũ Môn hóa rồng”, tượng trưng cho sự bền bỉ đưa Táo Quân về trời.'],
    ['Thả cá sao cho văn minh?', 'Nghiêng nhẹ túi sát mặt nước để cá tự bơi ra, không thả từ trên cầu cao và không xả túi nilon, tro vàng mã xuống sông hồ.']],
  taboos: [
    ['Tập trung cầu bình an, hòa thuận gia đạo thay vì cầu tài lộc quá đà', 'Táo Quân trông coi nếp nhà, lời khấn hợp nhất là về sự êm ấm.'],
    ['Đặt mâm cúng ở bàn thờ gia tiên hoặc bàn riêng sạch sẽ tại khu vực bếp', 'Thể hiện sự tôn trọng nơi Táo Quân cai quản.']],
  prayers: ['p07'] },

{ id: 'giao-thua', name: 'Tất niên & Giao thừa', special: 'giaothua', tagline: 'Tiễn năm cũ, đón năm mới',
  origin: 'Tất niên là bữa cơm cuối năm sum họp, mời tổ tiên về ăn Tết. Giao thừa là thời khắc chuyển giao, khi theo tín ngưỡng các vị Hành khiển bàn giao việc cai quản nhân gian cho năm mới. Tháng Chạp có năm chỉ có 29 ngày, nên đêm Giao thừa không phải lúc nào cũng là 30.',
  customs: {
    N: ['Cúng Giao thừa ngoài trời và trong nhà; đi chùa, hái lộc đầu năm.'],
    C: ['Cúng ngoài sân, cả nhà quây quần chờ pháo hoa.'],
    S: ['Cúng ngoài trời, nhiều nhà có bàn thờ Thiên trước cửa; xem pháo hoa đêm Giao thừa.'] },
  why: [
    ['Tại sao cúng Giao thừa ngoài trời?', 'Lễ đón tiễn các vị thần đi qua không gian trời đất, nên mâm lễ đặt ngoài sân hoặc trước cửa.'],
    ['Hái lộc đầu năm thế nào cho văn minh?', 'Lộc là chồi non, tượng trưng sinh sôi. Nên mua cành lộc bày bán sẵn, không bẻ cây ở chùa hay nơi công cộng.']],
  taboos: [
    ['Không bẻ cành cây nơi công cộng', 'Làm hại cây xanh và cảnh quan chung.'],
    ['Không đốt pháo nổ', 'Pháo nổ bị pháp luật cấm, gây nguy hiểm.']],
  prayers: ['p14', 'p08', 'p13', 'p11'] }
];

/* [vùng, nhóm, tên, ý nghĩa] — vùng: ALL | N | C | S */
const CL = {
  'tet': [
    ['N','chinh','Bánh chưng','Bánh vuông tượng trưng cho Đất, nhớ công ơn tổ tiên.'],
    ['C','chinh','Bánh tét hoặc bánh chưng','Miền Trung dùng cả hai loại, tùy địa phương.'],
    ['S','chinh','Bánh tét','Bánh tròn dài, dễ bảo quản trong khí hậu nóng.'],
    ['ALL','huong','Hương, nến/đèn','Thắp hương nối thông tin giữa con cháu và tổ tiên.'],
    ['N','huong','Mâm ngũ quả: chuối, bưởi, quất, hồng, phật thủ','Ngũ quả tượng trưng ngũ hành, ước vọng đủ đầy.'],
    ['C','huong','Mâm ngũ quả tùy mùa','Miền Trung không cố định loại quả, chọn quả tươi ngon.'],
    ['S','huong','Mâm ngũ quả: mãng cầu, dừa, đu đủ, xoài, sung','Đọc chệch là “cầu vừa đủ xài”.'],
    ['N','huong','Cành đào','Sắc hồng xua điều xấu, đón xuân.'],
    ['S','huong','Chậu mai vàng','Màu vàng tượng trưng phú quý, ấm áp.'],
    ['ALL','huong','Hoa tươi (cúc, lay ơn, vạn thọ)','Hoa tươi thể hiện sự tươi mới đầu năm.'],
    ['N','man','Gà trống luộc, xôi gấc','Gà trống báo sáng, xôi gấc đỏ cầu may.'],
    ['C','man','Dưa món, tré, nem chua','Món Tết đặc trưng xứ Huế, Quảng.'],
    ['S','man','Thịt kho hột vịt, canh khổ qua','Khổ qua: mong “cái khổ qua đi”.'],
    ['ALL','man','Mứt Tết, trà','Dùng mời tổ tiên và khách đến chúc Tết.']],
  'via-than-tai': [
    ['ALL','chinh','Kim ngân, vàng mã Thần Tài (tùy chọn)','Tượng trưng tiền bạc; dùng vừa phải.'],
    ['ALL','huong','Hương, nến, hoa tươi','Lễ cơ bản không thể thiếu.'],
    ['ALL','huong','Đĩa quả tươi','Quả tươi thể hiện lòng thành.'],
    ['ALL','chinh','5 chén rượu nhỏ, 1 chén nước','Năm chén ứng với Ngũ phương Thần tài.'],
    ['N','man','Xôi, gà luộc','Mâm cúng mặn phổ biến miền Bắc.'],
    ['S','man','Heo quay, tôm luộc, cua, trứng vịt','Heo quay da đỏ tượng trưng hồng phát.'],
    ['C','man','Bánh trái, xôi chè','Mâm cúng giản dị, thanh đạm.']],
  'ram-thang-gieng': [
    ['ALL','huong','Hương, hoa tươi, quả','Lễ chay dâng chùa.'],
    ['ALL','chinh','Oản, xôi chè (lễ chay)','Đồ chay phù hợp nơi chùa chiền.'],
    ['ALL','man','Mâm cơm cúng gia tiên','Cúng tại nhà sau khi đi lễ chùa.'],
    ['C','chinh','Hoa đăng (nếu dự hội)','Thả hoa đăng gửi gắm lời cầu nguyện.']],
  'han-thuc': [
    ['ALL','man','Bánh trôi (nhân đường phên)','Viên tròn gợi sự đoàn viên.'],
    ['ALL','man','Bánh chay (nhân đậu xanh)','Ăn kèm nước đường gừng, vừng.'],
    ['ALL','huong','Hương, hoa, quả','Lễ cơ bản.']],
  'gio-to': [
    ['ALL','chinh','Bánh chưng, bánh giầy','Theo tích Lang Liêu: Đất vuông, Trời tròn.'],
    ['ALL','huong','Hương, hoa, quả','Lễ cơ bản.'],
    ['N','chinh','Đồ dùng cho chuyến hành hương Đền Hùng','Nước uống, giày dễ đi, mũ nón.']],
  'thanh-minh': [
    ['ALL','chinh','Chổi, cuốc nhỏ, khăn lau','Dụng cụ dọn cỏ, sửa sang mộ.'],
    ['ALL','huong','Hương, nến, hoa tươi','Thắp tại mộ và nơi thờ Thổ địa nghĩa trang.'],
    ['ALL','huong','Quả, nước sạch','Dâng lễ đơn giản tại mộ.'],
    ['ALL','chinh','Túi đựng rác','Mang rác về, giữ nghĩa trang sạch.'],
    ['N','man','Xôi, gà (tùy gia đình)','Một số nơi bày lễ mặn tại mộ.']],
  'phat-dan': [
    ['ALL','huong','Hoa sen hoặc hoa tươi','Hoa sen tượng trưng tâm thanh tịnh.'],
    ['ALL','huong','Hương, quả','Lễ chay dâng Phật.'],
    ['ALL','chinh','Đồ chay (bánh, xôi, oản)','Ngày Phật Đản nên ăn chay.']],
  'doan-ngo': [
    ['ALL','man','Rượu nếp','Món đặc trưng “diệt sâu bọ”.'],
    ['N','huong','Mận, vải, dưa hấu','Quả chua, mát đầu hè.'],
    ['C','man','Bánh ú tro, chè kê','Đặc sản Tết Đoan Ngọ miền Trung.'],
    ['S','man','Bánh ú, chè trôi nước','Đặc sản Tết Đoan Ngọ miền Nam.'],
    ['ALL','huong','Hương, hoa','Lễ cơ bản.']],
  'vu-lan': [
    ['ALL','huong','Hương, hoa, quả','Lễ cúng gia tiên.'],
    ['ALL','man','Mâm cơm cúng gia tiên (chay hoặc mặn)','Dâng lên tổ tiên trong nhà.'],
    ['ALL','chinh','Mâm cúng chúng sinh: cháo trắng, gạo, muối','Bố thí cho vong linh không nơi nương tựa.'],
    ['ALL','chinh','Bỏng ngô, bánh kẹo, mía (cúng ngoài trời)','Sau lễ chia cho trẻ em, người qua đường.'],
    ['N','huong','Bông hồng cài áo','Đỏ: còn mẹ; trắng: mẹ đã mất.']],
  'trung-thu': [
    ['ALL','man','Bánh nướng, bánh dẻo','Bánh tròn tượng trưng trăng rằm, đoàn viên.'],
    ['ALL','huong','Bưởi, hồng, na, chuối','Quả mùa thu bày mâm cỗ.'],
    ['N','chinh','Đèn ông sao, mặt nạ, tò he','Đồ chơi truyền thống cho trẻ.'],
    ['S','chinh','Lồng đèn','Rước đèn đêm Rằm.'],
    ['ALL','huong','Hương, hoa','Cúng gia tiên trước khi phá cỗ.']],
  'ha-nguyen': [
    ['ALL','man','Cơm, xôi nấu từ gạo mới','Dâng hạt gạo đầu mùa.'],
    ['N','man','Cốm','Đặc sản mùa thu miền Bắc.'],
    ['ALL','huong','Hương, hoa, quả','Lễ cơ bản.']],
  'ong-tao': [
    ['ALL','chinh','3 bộ mũ áo hài Táo Quân','Hai mũ ông, một mũ bà; hành trang về trời.'],
    ['N','chinh','3 con cá chép sống','Phương tiện đưa Táo Quân về trời.'],
    ['C','chinh','Ngựa giấy có yên cương','Phương tiện đưa Táo Quân về trời theo quan niệm miền Trung.'],
    ['ALL','huong','Hương, đèn/nến','Lễ cơ bản.'],
    ['ALL','huong','Trầu cau','Lễ nghi truyền thống, thể hiện sự kính trọng.'],
    ['ALL','huong','Hoa cúc vàng/lay ơn','Hoa tươi thể hiện lòng thành.'],
    ['ALL','huong','Mâm ngũ quả','Năm loại quả tượng trưng ngũ hành.'],
    ['N','man','Xôi gấc','Màu đỏ cầu may mắn.'],
    ['C','man','Xôi gấc','Màu đỏ cầu may mắn.'],
    ['N','man','Gà trống luộc','Gà trống tượng trưng tiếng gáy báo sáng, khởi đầu mới.'],
    ['C','man','Gà trống luộc','Gà trống tượng trưng tiếng gáy báo sáng, khởi đầu mới.'],
    ['S','man','Đĩa kẹo thèo lèo (mè đen, đậu phộng)','Kẹo ngọt để Táo Quân “nói ngọt” với Ngọc Hoàng.']],
  'giao-thua': [
    ['ALL','chinh','Mâm lễ ngoài trời: gà luộc, xôi, rượu','Lễ đón tiễn các vị Hành khiển.'],
    ['ALL','huong','Hương, nến, hoa, mâm ngũ quả','Lễ cơ bản đặt ngoài sân.'],
    ['ALL','chinh','Mũ áo quan Hành khiển (tùy chọn)','Một số gia đình dâng, có thể lược bỏ.'],
    ['ALL','man','Mâm cơm Tất niên','Bữa cơm cuối năm mời tổ tiên.'],
    ['N','huong','Cành lộc (mua sẵn)','Lộc non tượng trưng sinh sôi.'],
    ['ALL','chinh','Khăn, nước thơm lau bàn thờ','Dọn bàn thờ sạch sẽ trước Tết.']]
};
const checklist = [];
for (const hid in CL) CL[hid].forEach((r, i) => checklist.push({ id: hid + '-' + i, holiday: hid, region: r[0], cat: r[1], name: r[2], note: r[3] }));


/* ---------- Bổ sung từ sách “Tìm hiểu các ngày lễ Tết trong năm” ---------- */
const MORE = {
  'tet': {
    more: '“Nguyên” nghĩa là bắt đầu, “Đán” là buổi sớm mai. Tết còn gọi là Tết Cả, Tết Ta, Tết Cổ truyền, kéo dài từ 23 tháng Chạp đến hết mùng 7 tháng Giêng; quan trọng nhất là ngày 30 và ba ngày đầu năm. Theo truyền thuyết, người Việt ăn Tết từ thời Hùng Vương, và bánh chưng, bánh giầy ra đời từ sáng kiến của Lang Liêu, con thứ 18 của vua Hùng thứ sáu.',
    facts: ['Tết là dịp đoàn viên, tạ ơn (con cháu tạ ơn ông bà, cha mẹ), thắt chặt tình thân và làm mới mọi thứ.', 'Những việc quen thuộc: dọn nhà, gói bánh chưng/bánh tét, biếu quà cuối năm, đi chợ Tết, hái lộc, xông nhà, chúc Tết, mừng tuổi.', 'Mừng tuổi chúc trẻ nhỏ hay ăn chóng lớn, chúc người già sống lâu mạnh khỏe.'],
    why: [['Vì sao có câu “Mùng Một Tết cha, mùng Hai Tết mẹ, mùng Ba Tết thầy”?', 'Câu ca dao nhắc thứ tự đi chúc Tết: ngày đầu dành cho họ nội, ngày thứ hai cho họ ngoại, ngày thứ ba để tạ ơn thầy cô, thể hiện đạo hiếu và tôn sư trọng đạo.']],
    verses: [['Cu kêu ba tiếng cu kêu,\nTrông mau tới Tết dựng nêu ăn chè.', 'Ca dao'], ['Đi đâu mặc kệ đi đâu,\nĐến ngày giỗ Tết phải mau mà về.', 'Ca dao'], ['Mồng Một thì Tết nhà cha,\nMồng Hai nhà vợ, mồng Ba nhà thầy.', 'Ca dao']]
  },
  'ram-thang-gieng': {
    more: 'Rằm tháng Giêng còn gọi là Tết Nguyên tiêu, Nguyên tịch, Nguyên dạ hay Tết Thượng nguyên. Tương truyền năm 180 TCN, vua Hán Văn Đế lên ngôi đúng ngày này và lấy làm ngày hội Hoa Đăng; khi du nhập vào Việt Nam, lễ được Việt hóa với nhiều hoạt động riêng. Xưa đây còn là Tết Trạng nguyên: vua mở tiệc ngắm trăng, mời các Trạng nguyên làm thơ, nay nhiều nơi vẫn tổ chức đêm thơ Nguyên tiêu.',
    facts: ['Tùy gia đình mà lễ Phật, cúng Thổ Công, Thần Tài, nhưng bao giờ cũng cúng gia tiên.', 'Hội An tổ chức lễ hội đèn lồng lớn vào đêm Rằm tháng Giêng.'],
    why: [['Đêm thơ Nguyên tiêu bắt nguồn từ đâu?', 'Từ tục Tết Trạng nguyên xưa: đêm trăng sáng đầu năm, vua mời các Trạng nguyên dự tiệc, ngắm hoa, làm thơ xướng họa. Ngày nay nhiều nơi giữ tục này bằng các đêm thơ.']],
    verses: [['Lễ Phật quanh năm,\nKhông bằng hội Rằm tháng Giêng.', 'Tục ngữ'], ['Rằm tháng Giêng, ai có tiền thì quảy,\nRằm tháng Bảy, người quảy kẻ không,\nRằm tháng Mười, mười người mười quảy.', 'Ca dao (“quảy” là cúng, cách nói miền Trung)']]
  },
  'han-thuc': {
    more: 'Tích xưa kể Giới Tử Thôi từng cắt thịt đùi nấu cho vua Tấn Văn Công ăn lúc lưu vong. Khi vua lên ngôi lại quên công ông; ông đưa mẹ vào núi Điền Sơn ở ẩn, không chịu ra nhận thưởng dù vua đốt rừng thúc ép, và hai mẹ con chết cháy. Vua thương xót, lệnh dân kiêng đốt lửa, chỉ ăn đồ nguội. Từ thời Lý, Tết Hàn thực được Việt hóa: người Việt không kiêng lửa, vẫn nấu cỗ cúng tổ tiên, làm bánh trôi bánh chay và về quê sum họp.',
    facts: ['Bánh trôi làm bằng bột nếp, nhân đường đỏ, luộc nổi thì vớt, rắc vừng khi ăn.', 'Bánh chay nhân đỗ xanh, ăn với nước chè sắn dây thơm mùi hoa bưởi.', 'Ngày nay có thêm bánh trôi lá dứa, nhân lạc, nhân đậu đỏ nước gừng.'],
    verses: [['Thân em vừa trắng lại vừa tròn,\nBảy nổi ba chìm với nước non.\nRắn nát mặc dầu tay kẻ nặn,\nMà em vẫn giữ tấm lòng son.', 'Bánh trôi nước, Hồ Xuân Hương']]
  },
  'gio-to': {
    more: 'Lễ hội Đền Hùng (Việt Trì, Phú Thọ) diễn ra từ hàng tuần trước ngày chính, với tục đâm đuống (đánh trống đồng) của người Mường, hành hương tưởng niệm, và kết thúc bằng lễ rước kiệu, dâng hương ở đền Thượng ngày mùng 10 tháng Ba. Năm 1917, triều Khải Định quy định ngày này cử hành quốc tế; năm 2001 Nghị định 82/2001/NĐ-CP xác lập đây là Quốc giỗ, và từ 2007 người lao động được nghỉ lễ.',
    facts: ['UNESCO đã công nhận “Tín ngưỡng thờ cúng Hùng Vương ở Phú Thọ” là di sản văn hóa phi vật thể đại diện của nhân loại.', 'Lễ vật dâng vua Hùng gồm lễ tam sinh, bánh chưng, bánh giầy và xôi nhiều màu; nhạc khí là trống đồng.'],
    why: [['Vì sao gọi là “Quốc giỗ”?', 'Theo truyền thuyết, con cả của Lạc Long Quân và Âu Cơ được truyền ngôi, lấy hiệu Hùng Vương. Người Việt coi vua Hùng là Tổ chung của dân tộc, nên ngày giỗ Tổ là ngày giỗ của cả nước.']],
    verses: [['Dù ai đi ngược về xuôi,\nNhớ ngày giỗ Tổ mùng Mười tháng Ba.', 'Ca dao']]
  },
  'thanh-minh': {
    more: '“Thanh” là khí trong, “minh” là sáng sủa: qua tiết Xuân phân, mưa bụi đã dứt, trời quang đãng. Tiết Thanh minh đến sau Lập xuân khoảng 60 ngày, kéo dài từ khoảng 4–5/4 đến 20–21/4 dương lịch. Nhiều dòng họ cũng chọn dịp này để làm giỗ Tổ họ.',
    facts: ['Tục ngữ có câu “cao nấm ấm mồ”: đắp mộ đầy đặn, dọn cỏ dại là một việc hiếu đạo.', 'Tháng Ba âm lịch có nhiều lễ hội, nên sau tảo mộ người ta thường đi chơi hội, gọi là “đạp thanh”.'],
    verses: [['Thanh minh trong tiết tháng Ba,\nLễ là tảo mộ, hội là đạp thanh.\nGần xa nô nức yến anh,\nChị em sắm sửa bộ hành chơi xuân.', 'Truyện Kiều, Nguyễn Du']]
  },
  'phat-dan': {
    more: 'Thái tử Tất Đạt Đa, con vua Tịnh Phạn và hoàng hậu Ma Da, sau khi thấy khổ đau của đời người đã rời hoàng cung tìm đường giải thoát, giác ngộ dưới cội Bồ đề năm 35 tuổi và giảng đạo 45 năm. Từ năm 1999, Liên Hợp Quốc công nhận Đại lễ Vesak (Tam hợp: đản sinh, thành đạo, nhập niết bàn) là lễ hội văn hóa tâm linh thế giới.',
    facts: ['Ở Việt Nam, Phật Đản không phải ngày nghỉ lễ chính thức, nhưng được chuẩn bị từ nhiều ngày trước nên gọi là “Mùa Phật đản”.', 'Phật tử ăn chay, không sát sinh, làm việc thiện, tặng quà người khó khăn.']
  },
  'doan-ngo': {
    more: '“Đoan” là mở đầu, “Ngọ” là giờ Ngọ (11h–13h), nên Tết Đoan ngọ thường ăn vào buổi trưa. Đây là thành quả của nền nông nghiệp lúa nước Bách Việt và cũng được coi là ngày giỗ Quốc mẫu Âu Cơ. Dân gian kể có ông lão Đôi Truân dạy dân lập đàn cúng bánh tro, trái cây rồi vận động thân thể, sâu bọ liền chết hết. Thuyết khác gắn với Khuất Nguyên, trung thần nước Sở gieo mình xuống sông Mịch La ngày mùng 5 tháng 5.',
    facts: ['Tục “khảo cây”: đúng giờ Ngọ, một người dưới gốc gõ vào cây ăn quả hỏi vì sao ít quả, một người trên cây “xin” hứa mùa sau sai trái.', 'Nhiều nơi xông nước năm loại lá (bạch đàn, xương rồng, ngũ trảo, dâu tằm, sả) để phòng cảm cúm; vùng biển đi tắm biển đúng giờ Ngọ.', 'Miền Bắc hay làm món vịt; Nam Trung Bộ và miền Nam có bánh tro (bánh ú, bánh gio) ăn với đường hoặc mật.'],
    verses: [['Tháng Năm nhớ Tết Đoan dương,\nLà ngày giỗ Mẹ Việt Thường Văn Lang.', 'Ca dao'], ['Tháng Tư đong đậu nấu chè,\nĂn Tết Đoan ngọ trở về tháng Năm.', 'Ca dao']]
  },
  'vu-lan': {
    more: 'Theo kinh Vu lan, tôn giả Mục Kiền Liên dùng thần thông thấy mẹ là bà Thanh Đề phải làm ngạ quỷ đói khát. Cơm dâng mẹ hóa lửa, Phật dạy chỉ có hợp lực chư tăng mười phương vào ngày Rằm tháng Bảy mới cứu được, từ đó có lễ Vu lan báo hiếu. Tục cúng cô hồn bắt nguồn từ tích A Nan gặp quỷ miệng lửa; Phật dạy bài chú để bố thí cho loài quỷ đói, dân gian hiểu rộng thành cúng thí cho vong hồn không nơi nương tựa.',
    facts: ['Lễ Vu lan cầu siêu cho cha mẹ nhiều đời; lễ cúng cô hồn bố thí cho vong linh không người thờ cúng. Hai lễ cùng ngày nhưng khác nhau.', 'Nhiều người cúng vào ban ngày vì tin rằng mặt trời lặn thì cửa âm phủ đã đóng.', 'Các chùa thường có lễ phóng sinh: thả chim, thả cá.'],
    verses: [['Khuyên nhau theo gót Mục Kiền Liên,\nBáo đáp ân thâm cả lưỡng miền.\nKẻ mất siêu sanh về Lạc quốc,\nNgười còn dương thế được an nhiên.', 'Thơ Vu lan'], ['Vu lan tháng Bảy ngày Rằm,\nLòng con hiếu thảo ghi lòng chớ quên.', 'Ca dao']]
  },
  'trung-thu': {
    more: 'Một tích kể vua Đường Minh Hoàng được đạo sĩ đưa lên cung trăng đêm Rằm tháng Tám, về cung bèn cho dân rước đèn, bày tiệc kỷ niệm. Người Việt lại có chuyện chị Hằng nhờ chú Cuội làm bánh dự thi của Ngọc Hoàng; bánh đoạt giải, được đặt tên “bánh Trung thu”, và chị Hằng xin mỗi năm được cùng Cuội xuống trần chơi với trẻ em vào đêm Rằm tháng Tám.',
    facts: ['Trung thu là dịp người lớn bày tỏ sự quan tâm đến trẻ em và biếu bánh, trà tạ ơn ông bà, thầy cô.', 'Xưa trai gái hát trống quân đối đáp dưới trăng rằm, vừa vui chơi vừa kén bạn trăm năm.', 'Mâm cỗ bày từ chiều 15 trên án thư ngoài hiên: bánh Trung thu, kẹo, mía, bưởi và hoa quả.']
  },
  'ha-nguyen': {
    more: 'Ngày Tết Cơm mới mỗi nơi một khác: mùng 1, Rằm hoặc cuối tháng Mười; có nơi làm vào mùng 10 tháng Mười, gọi là Tết Trùng thập (Song thập). Theo quan niệm xưa, đầu tháng Mười thiên đình cử thần Tam Thanh xuống xem việc làm nông, nên nhà nhà làm lễ cầu phúc và dâng cơm gạo mới lên tổ tiên. Đồng bào Việt Bắc, Tây Nguyên cũng ăn Tết được mùa khi lúa ngô trên nương đã thu hoạch xong.',
    facts: ['Cỗ cúng gồm xôi, cơm gạo mới, bánh giầy, chè kho; cúng xong cả nhà mới ăn cơm mới.', 'Con cháu mua gạo nếp mới và đặc sản giao mùa biếu ông bà, cha mẹ.']
  },
  'ong-tao': {
    more: 'Sự tích “hai ông một bà”: hai vợ chồng tiều phu nghèo giận nhau, người vợ bỏ đi lấy chồng thợ săn. Người chồng cũ đi tìm vợ, thành kẻ ăn xin, tình cờ gặp lại và trốn trong đống rơm. Người chồng mới đốt rơm lấy tro, người vợ thương chồng cũ nhảy vào lửa, người chồng mới cũng nhảy theo. Thượng đế cảm động phong cả ba làm Táo Quân: Thổ Công coi bếp, Thổ Địa coi nhà, Thổ Kỳ coi chợ búa.',
    why: [['Vì sao Táo Quân có hai ông một bà?', 'Theo sự tích người vợ và hai người chồng có tình có nghĩa, cùng chết trong đống lửa và được phong làm thần. Vì vậy bộ lễ luôn có hai mũ ông, một mũ bà.'], ['Táo Quân trở lại khi nào?', 'Táo Quân về trời ngày 23 tháng Chạp và trở lại trần gian vào đêm Giao thừa để tiếp tục trông coi bếp lửa.']]
  }
};
for (const h of holidays) {
  const m = MORE[h.id]; if (!m) continue;
  if (m.more) h.more = m.more;
  if (m.facts) h.facts = m.facts;
  if (m.why) h.why = h.why.concat(m.why);
  if (m.verses) h.verses = m.verses;
  h.src = 'Tìm hiểu các ngày lễ Tết trong năm';
}

/* Ngày kỷ niệm dương lịch: kind = 'quoc-le' (nghỉ lễ) | 'ky-niem' | 'quoc-te' */
const memorials = [
  { id: 'tet-duong-lich', name: 'Tết Dương lịch', solar: [1, 1], kind: 'quoc-le', off: 'Nghỉ 1 ngày', tagline: 'Ngày đầu năm mới theo lịch Gregory',
    origin: 'Còn gọi là Tết Tây. Giáo hoàng Gregory XIII năm 1582 chuẩn hóa cách tính lịch, cứ bốn năm có một năm nhuận, và lấy ngày 1/1 làm đầu năm. Ở Việt Nam, lịch dương được dùng từ thời Pháp thuộc; công sở nghỉ ngày 1/1 để đón năm mới.',
    meaning: ['Đánh dấu khởi đầu một năm làm việc, học tập mới.', 'Mọi giao dịch quốc tế dùng chung lịch dương cho thống nhất.'],
    activities: ['Gửi thiệp, lời chúc năm mới an bình, thịnh vượng.', 'Đi chơi, du lịch, xem bắn pháo hoa đêm 31/12.'],
    tip: 'Viết ba mục tiêu cho năm mới; Tết Âm lịch chính là dịp tốt để nhìn lại tiến độ.' },
  { id: 'hssv', name: 'Ngày Truyền thống Học sinh, Sinh viên', solar: [9, 1], kind: 'ky-niem', tagline: 'Tưởng nhớ Trần Văn Ơn và phong trào học sinh Sài Gòn',
    origin: 'Ngày 9/1/1950, hơn 2.000 học sinh, sinh viên cùng giáo viên và nhân dân Sài Gòn – Chợ Lớn biểu tình đòi trả tự do cho học sinh bị bắt và mở lại trường học. Học sinh Trần Văn Ơn (trường Pétrus Ký) bị bắn chết, gây chấn động phong trào đấu tranh.',
    meaning: ['Ghi nhận vai trò của học sinh, sinh viên trong lịch sử và trong xây dựng đất nước.'],
    activities: ['Các trường tổ chức mít tinh, hoạt động Đoàn – Hội, tuyên dương sinh viên tiêu biểu.'],
    tip: 'Gửi lời hỏi thăm thầy cô cũ hoặc ủng hộ học bổng cho học sinh khó khăn.' },
  { id: 'valentine', name: 'Lễ Tình nhân (Valentine)', solar: [14, 2], kind: 'quoc-te', tagline: 'Ngày tôn vinh tình yêu đôi lứa',
    origin: 'Đặt theo tên thánh Valentine, linh mục La Mã thế kỷ III. Hoàng đế Claudius II cấm cưới hỏi để trai tráng đi lính; Valentine vẫn bí mật làm lễ cưới cho các đôi trẻ nên bị kết án và hành quyết ngày 14/2.',
    meaning: ['Dịp để các đôi bày tỏ tình cảm, cũng là ngày trân trọng tình thân, tình bạn.'],
    activities: ['Tặng hoa, sô-cô-la, thiệp; hẹn hò, ăn tối cùng nhau.'],
    tip: 'Năm nào Valentine rơi gần Tết, có thể kết hợp đi lễ cầu duyên đầu năm (xem bài Văn khấn cầu duyên).' },
  { id: 'thay-thuoc', name: 'Ngày Thầy thuốc Việt Nam', solar: [27, 2], kind: 'ky-niem', tagline: '“Lương y phải như từ mẫu”',
    origin: 'Ngày 27/2/1955, Chủ tịch Hồ Chí Minh gửi thư cho Hội nghị cán bộ y tế với lời dạy “Lương y phải như từ mẫu”. Ngày 6/2/1985, Hội đồng Bộ trưởng ra Quyết định 39/HĐBT lấy ngày 27/2 hằng năm làm Ngày Thầy thuốc Việt Nam.',
    meaning: ['Tôn vinh y, bác sĩ và người làm ngành y; đề cao y đức.'],
    activities: ['Các bệnh viện tổ chức lễ kỷ niệm, khen thưởng; người bệnh gửi lời cảm ơn.'],
    tip: 'Nhắn một lời cảm ơn tới bác sĩ, điều dưỡng đã chăm sóc gia đình bạn.' },
  { id: 'phu-nu-quoc-te', name: 'Ngày Quốc tế Phụ nữ', solar: [8, 3], kind: 'quoc-te', tagline: 'Tôn vinh phụ nữ trên toàn thế giới',
    origin: 'Bắt nguồn từ cuộc đấu tranh đòi tăng lương, giảm giờ làm của nữ công nhân dệt may Mỹ ngày 8/3/1857 ở Chicago và New York. Phong trào lan rộng, với những người đi đầu như Clara Zetkin (Đức) và Rosa Luxemburg (Ba Lan).',
    meaning: ['Ghi nhận cuộc đấu tranh vì bình đẳng và hạnh phúc của phụ nữ.'],
    activities: ['Tặng hoa, quà, lời chúc cho mẹ, bà, chị em, đồng nghiệp nữ.'],
    tip: 'Thay vì chỉ tặng hoa, hãy dành cho mẹ một ngày nghỉ: nấu bữa tối, làm việc nhà thay mẹ.' },
  { id: 'ngay-sach', name: 'Ngày Sách và Văn hóa đọc Việt Nam', solar: [21, 4], kind: 'ky-niem', tagline: 'Chấn hưng văn hóa đọc',
    origin: 'Chọn tháng Tư vì đây là thời điểm phát hành cuốn “Đường Kách mệnh” của Chủ tịch Hồ Chí Minh, và gần Ngày Sách và Bản quyền thế giới 23/4.',
    meaning: ['Khuyến khích phong trào đọc sách, tôn vinh người viết, người làm sách và người đọc.'],
    activities: ['Hội sách, đường sách, giao lưu tác giả, tặng sách cho thư viện vùng khó khăn.'],
    tip: 'Đọc một cuốn về văn hóa Việt, ví dụ sách về phong tục lễ Tết.' },
  { id: 'thong-nhat', name: 'Ngày Giải phóng miền Nam, Thống nhất đất nước', solar: [30, 4], kind: 'quoc-le', off: 'Nghỉ 1 ngày', tagline: 'Non sông liền một dải',
    origin: 'Sau Hiệp định Paris (1/1973), cuộc Tổng tiến công và nổi dậy mùa xuân 1975 mở màn bằng trận Buôn Ma Thuột ngày 10/3 và kết thúc bằng chiến dịch Hồ Chí Minh. Trưa 30/4/1975, miền Nam hoàn toàn giải phóng, đất nước thống nhất.',
    meaning: ['Kết thúc cuộc kháng chiến dài nhất trong lịch sử chống ngoại xâm, mở ra thời kỳ hòa bình, thống nhất.'],
    activities: ['Treo cờ Tổ quốc, mít tinh, diễu binh, bắn pháo hoa; nghỉ lễ cùng 1/5.'],
    tip: 'Kỳ nghỉ 30/4 – 1/5 là dịp tốt để về quê thăm ông bà hoặc viếng nghĩa trang liệt sĩ.' },
  { id: 'lao-dong', name: 'Ngày Quốc tế Lao động', solar: [1, 5], kind: 'quoc-le', off: 'Nghỉ 1 ngày', tagline: '8 giờ làm, 8 giờ nghỉ, 8 giờ vui chơi',
    origin: 'Ngày 1/5/1886, 40.000 công nhân Chicago bãi công đòi ngày làm 8 giờ. Ba năm sau, Quốc tế II họp ở Paris lấy ngày 1/5 làm ngày đấu tranh chung của người lao động. Ở Việt Nam, ngày 2/9/1946 Chủ tịch Hồ Chí Minh ký sắc lệnh cho người lao động nghỉ có lương ngày này.',
    meaning: ['Tôn vinh người lao động và quyền được nghỉ ngơi, vui chơi.'],
    activities: ['Nghỉ lễ, du lịch; công đoàn tổ chức hoạt động cho công nhân.'],
    tip: 'Dành một ngày nghỉ thật sự: tắt thông báo công việc, ở bên gia đình.' },
  { id: 'nguoi-cao-tuoi', name: 'Ngày Người cao tuổi Việt Nam', solar: [6, 6], kind: 'ky-niem', tagline: 'Kính lão đắc thọ',
    origin: 'Ngày 26/5/2006, Thủ tướng ban hành Quyết định 772/QĐ-TTg lấy ngày 6/6 hằng năm làm Ngày truyền thống Người cao tuổi Việt Nam; Luật Người cao tuổi cũng quy định ngày này. Công dân từ đủ 60 tuổi được gọi là người cao tuổi.',
    meaning: ['Thể hiện truyền thống kính trọng, phụng dưỡng ông bà, cha mẹ.'],
    activities: ['Mừng thọ, thăm hỏi, tặng quà người cao tuổi ở địa phương.'],
    tip: 'Gọi video cho ông bà, hỏi chuyện xưa: Tết ngày trước nhà mình làm những gì.' },
  { id: 'bao-chi', name: 'Ngày Báo chí Cách mạng Việt Nam', solar: [21, 6], kind: 'ky-niem', tagline: 'Kỷ niệm số đầu tiên của báo Thanh niên',
    origin: 'Ngày 21/6/1925, tại Quảng Châu (Trung Quốc), báo “Thanh niên” do Nguyễn Ái Quốc sáng lập ra số đầu tiên. Năm 1985, Ban Bí thư lấy ngày này làm Ngày Báo chí Việt Nam.',
    meaning: ['Tôn vinh người làm báo và vai trò của báo chí trong đời sống xã hội.'],
    activities: ['Các cơ quan báo chí tổ chức lễ kỷ niệm, trao giải báo chí.'],
    tip: 'Ủng hộ báo chí chính thống: đọc và chia sẻ tin từ nguồn đáng tin cậy.' },
  { id: 'gia-dinh', name: 'Ngày Gia đình Việt Nam', solar: [28, 6], kind: 'ky-niem', tagline: 'Gia đình là tế bào của xã hội',
    origin: 'Ngày 4/5/2001, Thủ tướng ban hành Quyết định 72/2001/QĐ-TTg lấy ngày 28/6 hằng năm làm Ngày Gia đình Việt Nam, đề cao trách nhiệm xây dựng gia đình no ấm, bình đẳng, tiến bộ, hạnh phúc.',
    meaning: ['Tôn vinh giá trị gia đình Việt, nơi nuôi dưỡng nhân cách và gìn giữ truyền thống.'],
    activities: ['Các hoạt động văn hóa, hội thi gia đình; nhiều nhà tổ chức bữa cơm sum họp.'],
    tip: 'Tổ chức một bữa cơm cả nhà, không điện thoại. Có thể kể cho con nghe về gia phả, họ tộc.' },
  { id: 'thuong-binh-liet-si', name: 'Ngày Thương binh – Liệt sĩ', solar: [27, 7], kind: 'ky-niem', tagline: 'Uống nước nhớ nguồn, đền ơn đáp nghĩa',
    origin: 'Tháng 6/1947, Chủ tịch Hồ Chí Minh đề nghị chọn một ngày làm “Ngày Thương binh”. Hội nghị tại xã Phú Minh, huyện Đại Từ, Thái Nguyên thống nhất lấy ngày 27/7 và tổ chức ngay năm 1947; Bác gửi thư và góp một tháng lương ủng hộ thương binh.',
    meaning: ['Tri ân thương binh, liệt sĩ, người có công đã hy sinh vì độc lập dân tộc.'],
    activities: ['Thắp nến tri ân ở nghĩa trang liệt sĩ đêm 26/7, thăm hỏi gia đình chính sách.'],
    tip: 'Nếu nhà có người thân là liệt sĩ, đây là dịp thắp hương bàn thờ và viếng mộ; có thể dùng bài Văn khấn Gia tiên ngày lễ.' },
  { id: 'quoc-khanh', name: 'Ngày Quốc khánh', solar: [2, 9], kind: 'quoc-le', off: 'Nghỉ 2 ngày', tagline: 'Khai sinh nước Việt Nam Dân chủ Cộng hòa',
    origin: 'Sau Cách mạng tháng Tám, Chủ tịch Hồ Chí Minh soạn Tuyên ngôn Độc lập tại căn gác số 48 Hàng Ngang. Sáng 2/9/1945, tại Quảng trường Ba Đình, Người đọc bản Tuyên ngôn khai sinh nước Việt Nam Dân chủ Cộng hòa.',
    meaning: ['Đánh dấu nền độc lập, chấm dứt chế độ thực dân, phong kiến.'],
    activities: ['Treo cờ, mít tinh, diễu binh, bắn pháo hoa; nghỉ lễ 2 ngày.'],
    tip: 'Ghé Quảng trường Ba Đình hoặc bảo tàng lịch sử địa phương cùng gia đình.' },
  { id: 'doanh-nhan', name: 'Ngày Doanh nhân Việt Nam', solar: [13, 10], kind: 'ky-niem', tagline: 'Chiến sĩ trên mặt trận kinh tế',
    origin: 'Ngày 20/9/2004, Thủ tướng Phan Văn Khải ký quyết định lấy ngày 13/10 hằng năm làm Ngày Doanh nhân Việt Nam, ghi nhận vai trò của doanh nhân, từ những người như Bạch Thái Bưởi, Lương Văn Can đến thế hệ sau Đổi mới.',
    meaning: ['Tôn vinh doanh nhân làm ăn chân chính, tạo việc làm, đóng góp cho cộng đồng.'],
    activities: ['Hội thảo, tuyên dương doanh nhân, doanh nghiệp tiêu biểu.'],
    tip: 'Người kinh doanh có thể thắp hương Thần Tài – Thổ Địa, nguyện làm ăn chân chính, giữ chữ tín.' },
  { id: 'phu-nu-viet-nam', name: 'Ngày Phụ nữ Việt Nam', solar: [20, 10], kind: 'ky-niem', tagline: 'Giỏi việc nước, đảm việc nhà',
    origin: 'Ngày 20/10/1930, Hội Phụ nữ phản đế Việt Nam (nay là Hội Liên hiệp Phụ nữ Việt Nam) được thành lập. Ngày này được chọn làm ngày truyền thống của Hội và ngày tôn vinh phụ nữ Việt Nam.',
    meaning: ['Ghi nhận đóng góp của phụ nữ Việt Nam trong lịch sử và đời sống.'],
    activities: ['Tặng hoa, quà, lời chúc cho mẹ, vợ, chị em, đồng nghiệp nữ.'],
    tip: 'Hỏi mẹ món ăn bà ngoại hay nấu ngày Tết và học cách làm.' },
  { id: 'nha-giao', name: 'Ngày Nhà giáo Việt Nam', solar: [20, 11], kind: 'ky-niem', tagline: 'Tôn sư trọng đạo',
    origin: 'Năm 1957, Công đoàn Giáo dục Việt Nam cùng Liên hiệp quốc tế các Công đoàn giáo dục (FISE) chọn ngày 20/11/1958 là ngày Quốc tế Hiến chương các nhà giáo. Ngày 28/9/1982, Hội đồng Bộ trưởng ra Quyết định 167-HĐBT lấy ngày 20/11 hằng năm làm Ngày Nhà giáo Việt Nam.',
    meaning: ['Thể hiện truyền thống tôn sư trọng đạo, tri ân thầy cô.'],
    activities: ['Học trò thăm thầy cô, tặng hoa, thiệp; trường tổ chức mít tinh, văn nghệ.'],
    tip: 'Câu “mồng Ba Tết thầy” nhắc rằng tri ân thầy cô là nếp xưa; một tin nhắn cũng đủ ấm lòng.' },
  { id: 'qdnd', name: 'Ngày thành lập Quân đội Nhân dân Việt Nam', solar: [22, 12], kind: 'ky-niem', tagline: 'Ngày hội Quốc phòng toàn dân',
    origin: 'Ngày 22/12/1944, Đội Việt Nam Tuyên truyền Giải phóng quân được thành lập tại khu rừng Trần Hưng Đạo (Nguyên Bình, Cao Bằng) với 34 chiến sĩ do Võ Nguyên Giáp chỉ huy, thắng ngay hai trận đầu ở Phai Khắt, Nà Ngần.',
    meaning: ['Ghi nhận quân đội “từ nhân dân mà ra, vì nhân dân mà chiến đấu”; cũng là Ngày hội Quốc phòng toàn dân.'],
    activities: ['Mít tinh, giao lưu, thăm hỏi các đơn vị quân đội, cựu chiến binh.'],
    tip: 'Hỏi thăm ông bà, cha chú từng đi bộ đội, nghe kể chuyện thời quân ngũ.' },
  { id: 'giang-sinh', name: 'Lễ Giáng sinh (Noel)', solar: [25, 12], kind: 'quoc-te', tagline: 'Mùa an lành cuối năm',
    origin: 'Lễ kỷ niệm ngày sinh của Chúa Giê-su theo Kitô giáo. Ở Việt Nam, Giáng sinh trở thành dịp vui chung cuối năm của nhiều người, không chỉ người Công giáo.',
    meaning: ['Thông điệp yêu thương, sẻ chia và đoàn tụ gia đình.'],
    activities: ['Đêm 24/12 dự lễ ở nhà thờ, ngắm hang đá, trang trí cây thông, tặng quà.'],
    tip: 'Sau Giáng sinh chỉ còn khoảng một tháng đến Tết Ông Công Ông Táo: bắt đầu lên checklist dọn nhà cuối năm.' }
];
const MEMO_KINDS = { 'quoc-le': 'Quốc lễ', 'ky-niem': 'Ngày kỷ niệm', 'quoc-te': 'Ngày quốc tế' };

return { memorials, MEMO_KINDS, REGIONS, LOCATIONS, PURPOSES, CATS, HANH_KHIEN, glossary, prayers, holidays, checklist };
})();
