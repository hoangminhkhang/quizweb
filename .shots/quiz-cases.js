// True/false (every key style of the a, b, c, d form + single-statement forms) and short-answer cases.
// Q(input, expected) — expected: { type, answer | judge | options | n | text | explain } or { err: true } or { count }

/* ---------- II. Đúng/Sai — the a, b, c, d statement form ---------- */
Q(`Câu 1: Xét các phát biểu về tế bào:
a) Tế bào A có nhiều khả năng là bạch cầu tiêu diệt mầm bệnh.
b) Tế bào B cần ít ATP hơn tế bào A.
c) Tế bào B có nhiều lông mao, là biểu mô lót đường hô hấp.
d) Tế bào B tổng hợp protein nhiều hơn tế bào A.
Đáp án: a) Sai; b) Sai; c) Đúng; d) Đúng`, { type: "tfm", judge: [1, 1, 0, 0], n: 4 }, "key a) Sai; b) Sai…");

Q(`Câu 2: Cho các phát biểu sau về quang hợp:
a. Quang hợp diễn ra ở lục lạp.
b. Ánh sáng là nguồn năng lượng.
c. Oxy được giải phóng vào khí quyển.
d. Diệp lục hấp thụ ánh sáng.
Đáp án: Đ - Đ - Đ - Đ`, { type: "tfm", judge: [0, 0, 0, 0], n: 4, text: "quang hợp" }, "key Đ - Đ - Đ - Đ");

Q(`Câu 3: Cho các phát biểu:
a. Nước sôi ở 100°C ở mực nước biển.
b. Ánh sáng truyền chậm hơn âm thanh.
c. Con người có 46 nhiễm sắc thể.
d. Mặt Trăng tự phát sáng.
Đáp án: ĐSĐS`, { type: "tfm", judge: [0, 1, 0, 1] }, "key ĐĐSS run together");

Q(`Câu 4: Cho các phát biểu:
a. Hà Nội là thủ đô Việt Nam.
b. Huế là thành phố lớn nhất nước.
c. Đà Nẵng nằm ở miền Trung.
d. Cần Thơ thuộc miền Bắc.
Đáp án: aĐ bS cĐ dS`, { type: "tfm", judge: [0, 1, 0, 1] }, "key aĐ bS cĐ dS");

Q(`Câu 5: Cho các phát biểu:
a. Nước biển có vị mặn.
b. Cá thở bằng phổi.
c. Chim có lông vũ.
d. Rắn có chân.
a. Đúng
b. Sai
c. Đúng
d. Sai`, { type: "tfm", judge: [0, 1, 0, 1] }, "key on its own lines");

Q(`Câu 6: Xét các phát biểu:
a. 2 + 2 = 4.
b. 3 × 3 = 6.
c. 10 : 2 = 5.
d. 7 − 1 = 5.
Đáp án: 1-Đúng, 2-Sai, 3-Đúng, 4-Sai`, { type: "tfm", judge: [0, 1, 0, 1] }, "key 1-Đúng, 2-Sai…");

Q(`Câu 7: Xét các phát biểu:
a. Trái Đất quay quanh Mặt Trời.
b. Sao Kim gần Mặt Trời hơn Trái Đất.
c. Sao Hỏa có hai mặt trăng.
d. Sao Mộc là hành tinh khí.
Đáp án: a Sai, b Đúng, c Đúng, d Đúng`, { type: "tfm", judge: [1, 0, 0, 0] }, "key a Sai, b Đúng…");

Q(`Câu 8: Xét các phát biểu:
a. Nước là hợp chất.
b. Oxi là đơn chất.
c. Muối ăn là hỗn hợp.
d. Không khí là hỗn hợp.
a\tĐúng
b\tĐúng
c\tSai
d\tĐúng`, { type: "tfm", judge: [0, 0, 1, 0] }, "key tab-separated");

Q(`Câu 9: Cho các nhận định:
a. ADN có cấu trúc xoắn kép.
b. ARN chỉ có ở nhân tế bào.
c. Protein do ribosome tổng hợp.
d. Enzyme đều là protein.
Đáp án: a. Đúng   b. Sai   c. Đúng   d. Đúng`, { type: "tfm", judge: [0, 1, 0, 0] }, "key inline a. Đúng   b. Sai");

Q(`Câu 10: Xét các phát biểu sau:
A. Tế bào A có nhiều khả năng là bạch cầu.
B. Tế bào B cần ít ATP hơn tế bào A.
C. Tế bào B có nhiều lông mao.
D. Tế bào B tổng hợp protein nhiều hơn.
Đáp án: Đ-S-Đ-S`, { type: "tfm", judge: [0, 1, 0, 1] }, "uppercase statements, key Đ-S-Đ-S");

Q(`Câu 11: Xét các phát biểu:
a. Tế bào A có nhiều khả năng là bạch cầu.
b. Tế bào B cần ít ATP hơn tế bào A.
c. Tế bào B có nhiều lông mao.
d. Tế bào B tổng hợp protein nhiều hơn.
Đáp án: a) Đúng b) Sai c) Đúng d) Sai`, { type: "tfm", judge: [0, 1, 0, 1] }, "key inline a) Đúng b) Sai");

Q(`Câu 12: Xét các phát biểu:
a. Kim loại dẫn điện tốt.
b. Nhựa dẫn điện tốt.
c. Nước nguyên chất dẫn điện tốt.
d. Không khí khô dẫn điện tốt.
Đáp án: T F F F`, { type: "tfm", judge: [0, 1, 1, 1] }, "key T F F F");

Q(`Câu 13: Xét các phát biểu:
a. Kim loại dẫn điện tốt.
b. Nhựa dẫn điện tốt.
c. Nước nguyên chất dẫn điện tốt.
d. Không khí khô dẫn điện tốt.
Đáp án: a-Đ b-S c-S d-S`, { type: "tfm", judge: [0, 1, 1, 1] }, "key a-Đ b-S");

Q(`Câu 14: Xét các nhận định sau về học tập:
a. Ôn tập ngắt quãng giúp nhớ lâu.
*b. Học dồn một đêm là cách nhớ tốt nhất.
c. Tự kiểm tra giúp phát hiện chỗ hổng.
d. Ngủ đủ giấc hỗ trợ ghi nhớ.
Đáp án: Đ-S-Đ-Đ`, { type: "tfm", judge: [0, 1, 0, 0] }, "answer line wins over a star");

Q(`Câu 15: Xét các phát biểu sau:
a. Ôn tập ngắt quãng giúp nhớ lâu ✓
b. Học dồn một đêm là cách nhớ tốt nhất
c. Tự kiểm tra giúp phát hiện chỗ hổng ✓
d. Ngủ đủ giấc hỗ trợ ghi nhớ ✓`, { type: "tfm", judge: [0, 1, 0, 0], options: ["Ôn tập ngắt quãng giúp nhớ lâu", "Học dồn một đêm là cách nhớ tốt nhất", "Tự kiểm tra giúp phát hiện chỗ hổng", "Ngủ đủ giấc hỗ trợ ghi nhớ"] }, "ticked statements are the true ones");

Q(`Câu 16: Xét các phát biểu sau:
a. Ôn tập ngắt quãng giúp nhớ lâu (Đúng)
b. Học dồn một đêm là cách nhớ tốt nhất (Sai)
c. Tự kiểm tra giúp phát hiện chỗ hổng (Đúng)
d. Ngủ đủ giấc hỗ trợ ghi nhớ (Đúng)`, { type: "tfm", judge: [0, 1, 0, 0], options: ["Ôn tập ngắt quãng giúp nhớ lâu", "Học dồn một đêm là cách nhớ tốt nhất", "Tự kiểm tra giúp phát hiện chỗ hổng", "Ngủ đủ giấc hỗ trợ ghi nhớ"] }, "every statement carries its verdict in brackets");

Q(`Câu 17: Xét các phát biểu sau:
a. Ôn tập ngắt quãng giúp nhớ lâu — Đúng
b. Học dồn một đêm là cách nhớ tốt nhất – Sai
c. Tự kiểm tra giúp phát hiện chỗ hổng - Đúng
d. Ngủ đủ giấc hỗ trợ ghi nhớ — Sai`, { type: "tfm", judge: [0, 1, 0, 1], options: ["Ôn tập ngắt quãng giúp nhớ lâu", "Học dồn một đêm là cách nhớ tốt nhất", "Tự kiểm tra giúp phát hiện chỗ hổng", "Ngủ đủ giấc hỗ trợ ghi nhớ"] }, "verdict after a dash");

Q(`Câu 18: Xét các phát biểu:
a. Hà Nội là thủ đô của Việt Nam.
b. Sài Gòn là thủ đô của Việt Nam.
Đáp án: Đ-S`, { type: "tfm", judge: [0, 1], n: 2 }, "two statements with a Đ-S key");

Q(`Câu 19: Cho sơ đồ chuyển hóa glucôzơ ở tế bào:
a. Giai đoạn đường phân diễn ra trong tế bào chất.
b. Chu trình Krebs diễn ra ở màng trong ti thể.
c. Chuỗi truyền electron tạo nhiều ATP nhất.
d. Lên men tạo nhiều ATP hơn hô hấp.
Đáp án: a) Đúng; b) Sai; c) Đúng; d) Sai
Giải thích: Đường phân ở tế bào chất, chu trình Krebs ở chất nền ti thể.`, { type: "tfm", judge: [0, 1, 0, 1], explain: "chất nền ti thể" }, "multi-statement with explanation");

/* ---------- II. Đúng/Sai — one statement ---------- */
Q(`Câu 20: Hà Nội là thủ đô của Việt Nam?
Đúng
Sai
Đáp án: Đúng`, { type: "tf", answer: 0 }, "Đúng / Sai lines");

Q(`Câu 21: Cá mập là loài cá?
Đúng/Sai
Đáp án: Đ`, { type: "tf", answer: 0 }, "Đúng/Sai pair line");

Q(`Câu 22: Mặt Trời quay quanh Trái Đất?
*Đúng
Sai`, { type: "tf", answer: 0 }, "*Đúng");

Q(`Câu 23: Chuột là loài bò sát?
Đúng ✓
Sai`, { type: "tf", answer: 0 }, "tick marks the keyed answer");

Q(`Câu 24: Nước biển có vị mặn?
A. Đúng   B. Sai
Đáp án: A`, { type: "tf", answer: 0 }, "A. Đúng   B. Sai");

Q(`Câu 25: Nước biển có vị mặn?
a. Đúng
b. Sai
Đáp án: a`, { type: "tf", answer: 0 }, "a. Đúng / b. Sai");

Q(`Câu 26: The Sun orbits the Earth?
True
False
Answer: F`, { type: "tf", answer: 1 }, "True / False");

Q(`Câu 27: Ánh sáng truyền nhanh hơn âm thanh?
Đúng`, { type: "tf", answer: 0, text: "Ánh sáng truyền nhanh hơn âm thanh?" }, "answer on a line of its own");

Q(`Câu 28: Ánh sáng truyền nhanh hơn âm thanh? — Đúng`, { type: "tf", answer: 0, text: "Ánh sáng truyền nhanh hơn âm thanh?" }, "answer after a dash");

Q(`Câu 29: Ánh sáng truyền nhanh hơn âm thanh? (Đúng)`, { type: "tf", answer: 0, text: "Ánh sáng truyền nhanh hơn âm thanh?", notText: "Đúng" }, "answer in brackets");

Q(`Câu 30: Chuột là loài bò sát? → Sai`, { type: "tf", answer: 1, text: "Chuột là loài bò sát?" }, "answer after an arrow");

Q(`Câu 31: HTTP là giao thức thuộc tầng ứng dụng?
Đ/S
ĐA: Đ
Giải thích: HTTP thuộc tầng ứng dụng.`, { type: "tf", answer: 0, explain: "tầng ứng dụng" }, "Đ/S with ĐA: Đ");

/* ---------- III. Trả lời ngắn ---------- */
Q(`Câu 32: Nước sôi ở bao nhiêu độ C ở mực nước biển?
Đáp án: 100`, { type: "sa", options: ["100"], text: "Nước sôi ở bao nhiêu độ C" }, "short answer, number");

Q(`Câu 33: What is the capital of Vietnam?
Answer: Hanoi`, { type: "sa", options: ["Hanoi"] }, "short answer, text");

Q(`Câu 34: Một vật chuyển động với vận tốc 5 m/s trong 4 giây. Quãng đường vật đi được là bao nhiêu mét?
Trả lời: 20
Giải thích: s = v × t = 5 × 4 = 20 m.`, { type: "sa", options: ["20"], explain: "s = v × t" }, "Trả lời: … with explanation");

Q(`Câu 35: 2 + 2 × 2 = ?
Đáp án: 6
Giải thích: Nhân trước, cộng sau.`, { type: "sa", options: ["6"], explain: "Nhân trước" }, "short answer keeps its explanation");

/* ---------- I. Trắc nghiệm — still as before ---------- */
Q(`Câu 36: 1 byte bằng bao nhiêu bit?
A. 4
B. 8
C. 16
D. 32
Đáp án: B`, { type: "mc", answer: 1, n: 4 }, "plain multiple choice");

Q(`Câu 37: Thủ đô của Úc là?
A. Sydney
*B. Canberra
C. Melbourne
D. Perth`, { type: "mc", answer: 1 }, "starred option");

Q(`Câu 38: Trong 4 (s) đầu vật đi được quãng đường là
A. 5 (m).
B. 10 (m).
C. 15 (m).
D. 20 (m).
Đáp án: B`, { type: "mc", answer: 1, options: ["5 (m).", "10 (m).", "15 (m).", "20 (m)."] }, "units in brackets are not a true/false key");

Q(`Câu 39: Thời gian rơi của vật là
A. 2 (s).
B. 4 (s).
C. 6 (s).
D. 8 (s).`, { err: true }, "no key: bracketed units alone must not become a key");

Q(`Câu 40: Phím tắt nào mở Task Manager trực tiếp trên Windows?
A. Ctrl + Alt + Del
B. Ctrl + Shift + Esc
C. Alt + F4
D. Win + D
Đáp án: Ctrl + Shift + Esc`, { type: "mc", answer: 1 }, "answer by option text");

Q(`Câu 41: RAM là viết tắt của?
A. Random Access Memory
B. Read Access Memory
C. Rapid Action Module
D. Runtime Active Memory
Lời giải: Chọn A. RAM — random access memory, mất dữ liệu khi tắt máy.`, { type: "mc", answer: 0, options: ["Random Access Memory", "Read Access Memory", "Rapid Action Module", "Runtime Active Memory"], explain: "mất dữ liệu" }, "Lời giải: Chọn A …");

Q(`Câu 42: HTTP là viết tắt của?
A. HyperText Transfer Protocol
B. High-Tech Transfer Protocol
C. Hyperlink Text Type Protocol
D. Home Tool Transfer Protocol
Đáp án: A
Lời giải: HTTP là giao thức truyền siêu văn bản.`, { type: "mc", answer: 0, options: ["HyperText Transfer Protocol", "High-Tech Transfer Protocol", "Hyperlink Text Type Protocol", "Home Tool Transfer Protocol"], explain: "siêu văn bản" }, "Lời giải after the answer line");

Q(`Câu 43: CPU là viết tắt của?
A. Central Processing Unit
B. Computer Personal Unit
C. Central Program Utility
D. Control Processing User
Giải thích: Đáp án cần chọn là: A`, { type: "mc", answer: 0 }, "answer named inside the explanation");

/* ---------- a whole paper with section headings ---------- */
Q(`PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn.
Câu 44: 1 byte bằng bao nhiêu bit?
A. 4
B. 8
C. 16
D. 32
Đáp án: B

PHẦN II. Câu trắc nghiệm đúng sai.
Câu 45: Xét các phát biểu:
a. Kim loại dẫn điện tốt.
b. Nhựa dẫn điện tốt.
c. Nước nguyên chất dẫn điện tốt.
d. Không khí khô dẫn điện tốt.
Đáp án: Đ-S-S-S

PHẦN III. Câu trắc nghiệm trả lời ngắn.
Câu 46: Nước sôi ở bao nhiêu độ C?
Đáp án: 100`, { count: 3 }, "three parts with headings");

/* ---------- II. Đúng/Sai — the key names the true statements, trails into its reasoning, or sits in the explanation ---------- */
Q(`Câu 47: Xét các phát biểu sau về học tập:
a. Ôn tập ngắt quãng giúp nhớ lâu.
b. Học dồn một đêm là cách nhớ tốt nhất.
c. Tự kiểm tra giúp phát hiện chỗ hổng.
d. Ngủ đủ giấc hỗ trợ ghi nhớ.
Đáp án: a, c`, { type: "tfm", judge: [0, 1, 0, 1], options: ["Ôn tập ngắt quãng giúp nhớ lâu.", "Học dồn một đêm là cách nhớ tốt nhất.", "Tự kiểm tra giúp phát hiện chỗ hổng.", "Ngủ đủ giấc hỗ trợ ghi nhớ."] }, "Đáp án: a, c");

Q(`Câu 48: Xét các phát biểu:
A. Kim loại dẫn điện tốt.
B. Nhựa dẫn điện tốt.
C. Nước nguyên chất dẫn điện tốt.
D. Không khí khô dẫn điện tốt.
Đáp án: A và D đúng.`, { type: "tfm", judge: [0, 1, 1, 0], options: ["Kim loại dẫn điện tốt.", "Nhựa dẫn điện tốt.", "Nước nguyên chất dẫn điện tốt.", "Không khí khô dẫn điện tốt."] }, "Đáp án: A và D đúng.");

Q(`Câu 49: Xét các nhận định:
a. ADN có cấu trúc xoắn kép.
b. ARN chỉ có ở nhân tế bào.
c. Protein do ribosome tổng hợp.
d. Enzyme đều là protein.
Đáp án: a; b; d`, { type: "tfm", judge: [0, 0, 1, 0] }, "Đáp án: a; b; d");

Q(`Câu 50: Xét các phát biểu:
a. Nước sôi ở 100°C ở mực nước biển.
b. Ánh sáng truyền chậm hơn âm thanh.
c. Con người có 46 nhiễm sắc thể.
d. Mặt Trăng tự phát sáng.
Đáp án: 1, 3`, { type: "tfm", judge: [0, 1, 0, 1] }, "Đáp án: 1, 3");

Q(`Câu 51: Xét các phát biểu:
a. Hà Nội là thủ đô Việt Nam.
b. Huế là thành phố lớn nhất nước.
c. Đà Nẵng nằm ở miền Trung.
d. Cần Thơ thuộc miền Bắc.
Đáp án: a hoặc c`, { type: "tfm", judge: [0, 1, 0, 1] }, "Đáp án: a hoặc c");

Q(`Câu 52: 1 byte bằng bao nhiêu bit?
A. 4
B. 8
C. 16
D. 32
Đáp án: B, E`, { type: "mc", answer: 1, options: ["4", "8", "16", "32"] }, "a letter past the last option is no list");

Q(`Câu 53: Chọn câu đúng?
A. Một
B. Hai
C. Ba
D. Bốn
Đáp án: B.`, { type: "mc", answer: 1, options: ["Một", "Hai", "Ba", "Bốn"] }, "a full stop after the key letter is not part of the last option");

Q(`Câu 54: Xét các phát biểu:
a. Quang hợp diễn ra ở lục lạp.
b. Quang hợp chỉ diễn ra ban đêm.
c. Oxy được giải phóng ở pha sáng.
d. Diệp lục hấp thụ ánh sáng.
1) Đúng 2) Sai 3) Đúng 4) Đúng`, { type: "tfm", judge: [0, 1, 0, 0] }, "key 1) Đúng 2) Sai…");

Q(`Câu 55: Xét các phát biểu về quang hợp:
a. Quang hợp diễn ra ở lục lạp.
b. Quang hợp chỉ diễn ra ban đêm.
c. Oxy được giải phóng ở pha sáng.
d. Diệp lục hấp thụ ánh sáng.
Lời giải:
a) Đúng. Quang hợp diễn ra ở lục lạp của tế bào lá.
b) Sai. Pha sáng cần ánh sáng nên không diễn ra ban đêm.
c) Đúng. Oxy thoát ra khi nước bị phân li ở pha sáng.
d) Đúng. Diệp lục hấp thụ chủ yếu ánh sáng đỏ và xanh tím.`, { type: "tfm", judge: [0, 1, 0, 0], options: ["Quang hợp diễn ra ở lục lạp.", "Quang hợp chỉ diễn ra ban đêm.", "Oxy được giải phóng ở pha sáng.", "Diệp lục hấp thụ ánh sáng."], explain: "pha sáng" }, "key inside the explanation");

Q(`Câu 56: Xét các phát biểu:
a. Trái Đất quay quanh Mặt Trời.
b. Sao Kim gần Mặt Trời hơn Trái Đất.
c. Sao Hỏa có hai mặt trăng.
d. Sao Mộc là hành tinh khí.
Lời giải: Đáp án: Đ-S-Đ-Đ`, { type: "tfm", judge: [0, 1, 0, 0], noExplain: true }, "one-go key inside the explanation");

Q(`Câu 57: Xét các phát biểu:
a. Nước là hợp chất.
b. Oxi là đơn chất.
c. Muối ăn là hợp chất.
d. Không khí là hỗn hợp.
Lời giải: Đáp án Đ-S-Đ-Đ. Nước và muối ăn là hợp chất, oxi là đơn chất, không khí là hỗn hợp nhiều khí.`, { type: "tfm", judge: [0, 1, 0, 0], explain: "Nước và muối ăn là hợp chất" }, "key + reasoning inside the explanation");

Q(`Câu 58: Xét các phát biểu:
a. Kim loại dẫn điện tốt.
b. Nhựa dẫn điện tốt.
c. Nước nguyên chất dẫn điện tốt.
d. Không khí khô dẫn điện tốt.
Đáp án: Đ-S-S-S. Chỉ kim loại dẫn điện tốt.`, { type: "tfm", judge: [0, 1, 1, 1], options: ["Kim loại dẫn điện tốt.", "Nhựa dẫn điện tốt.", "Nước nguyên chất dẫn điện tốt.", "Không khí khô dẫn điện tốt."] }, "the key is followed by its reasoning");

Q(`Câu 59: Xét các nhận định:
a. ADN có cấu trúc xoắn kép.
b. ARN chỉ có ở nhân tế bào.
c. Protein do ribosome tổng hợp.
d. Enzyme đều là protein.
Lời giải: Đáp án: a và c`, { type: "tfm", judge: [0, 1, 0, 1], noExplain: true }, "Đáp án: a và c inside the explanation");

Q(`Câu 60: CPU là viết tắt của?
A. Central Processing Unit
B. Computer Personal Unit
C. Central Program Utility
D. Control Processing User
Lời giải: Đáp án đúng là A vì CPU — central processing unit — là bộ xử lý trung tâm.`, { type: "mc", answer: 0 }, "a multiple-choice explanation is not read as a true/false key");

/* ---------- the forms the format help (<pre id="fmtQuiz">) shows — each line of it must keep working ---------- */
Q(`Câu 61: Xét các phát biểu về học tập:
a. Ôn tập ngắt quãng giúp nhớ lâu.
b. Học dồn một đêm là cách nhớ tốt nhất.
c. Tự kiểm tra giúp phát hiện chỗ hổng.
d. Ngủ đủ giấc hỗ trợ ghi nhớ.
Lời giải: a) Đúng vì não cần thời gian củng cố; b) Sai vì học dồn mau quên; c) Đúng vì tự kiểm tra lòi ra chỗ hổng; d) Sai vì ngủ đủ mới nhớ lâu.`, { type: "tfm", judge: [0, 1, 0, 1], explain: "vì" }, "Lời giải: a) Đúng vì…; b) Sai vì… on one line");

Q(`Câu 62: Xét các phát biểu:
✓ a. Ôn tập ngắt quãng giúp nhớ lâu.
b. Học dồn một đêm là cách nhớ tốt nhất.
✓ c. Tự kiểm tra giúp phát hiện chỗ hổng.
d. Ngủ đủ giấc hỗ trợ ghi nhớ.`, { type: "tfm", judge: [0, 1, 0, 1], options: ["Ôn tập ngắt quãng giúp nhớ lâu.", "Học dồn một đêm là cách nhớ tốt nhất.", "Tự kiểm tra giúp phát hiện chỗ hổng.", "Ngủ đủ giấc hỗ trợ ghi nhớ."] }, "✓ a. ticks the true statements");

Q(`Câu 63: Thủ đô của Việt Nam là?
Trả lời: Hà Nội`, { type: "sa", options: ["Hà Nội"] }, "Trả lời: …");

Q(`Câu 64: Thủ đô của Việt Nam là?
Đáp án: Hà Nội / Ha Noi`, { type: "sa", options: ["Hà Nội / Ha Noi"] }, "several accepted answers");

Q(`Câu 65: Cá mập là loài cá?
Đúng/Sai
*Đúng`, { type: "tf", answer: 0 }, "*Đúng");

Q(`Question 66: Read the statements:
a. Metals conduct electricity.
b. Plastic conducts electricity.
c. Pure water conducts electricity.
d. Dry air conducts electricity.
Answer: a) True; b) False; c) False; d) False`, { type: "tfm", judge: [0, 1, 1, 1], text: "Read the statements" }, "EN key a) True; b) False…");

Q(`Question 67: Read the statements:
a. The Earth orbits the Sun.
b. The Sun orbits the Earth.
c. The Moon orbits the Earth.
d. The Earth orbits the Moon.
1) True 2) False 3) True 4) False`, { type: "tfm", judge: [0, 1, 0, 1] }, "EN key 1) True 2) False…");

Q(`Question 68: Read the statements:
a. Metals conduct electricity.
b. Plastic conducts electricity.
c. Pure water conducts electricity.
d. Dry air conducts electricity.
Answer: T - F - F - F`, { type: "tfm", judge: [0, 1, 1, 1] }, "EN key T - F - F - F");

Q(`Question 69: Read the statements:
a. Metals conduct electricity.
b. Plastic conducts electricity.
c. Pure water conducts electricity.
d. Dry air conducts electricity.
Answer: TFTT`, { type: "tfm", judge: [0, 1, 0, 0] }, "EN key TFTT");

Q(`Question 70: Read the statements:
a. Metals conduct electricity.
b. Plastic conducts electricity.
c. Pure water conducts electricity.
d. Dry air conducts electricity.
Answer: aT bF cT dT`, { type: "tfm", judge: [0, 1, 0, 0] }, "EN key aT bF cT dT");

Q(`Question 71: Read the statements:
a. Spaced revision helps you remember.
b. Cramming is the best way to remember.
c. Self-testing finds the gaps.
d. Sleep does not affect memory.
Answer: a, c`, { type: "tfm", judge: [0, 1, 0, 1] }, "EN Answer: a, c");

Q(`Question 72: Read the statements:
a. Spaced revision helps you remember (True)
b. Cramming is the best way to remember (False)
c. Self-testing finds the gaps – True
d. Sleep does not affect memory — False`, { type: "tfm", judge: [0, 1, 0, 1], options: ["Spaced revision helps you remember", "Cramming is the best way to remember", "Self-testing finds the gaps", "Sleep does not affect memory"] }, "EN a. … (True) / a. … – False");

Q(`Question 73: Read the statements:
a. Metals conduct electricity.
b. Plastic conducts electricity.
c. Pure water conducts electricity.
d. Dry air conducts electricity.
Explanation: a) True because metals have free electrons; b) False because plastic is an insulator; c) False because pure water has almost no ions; d) False because dry air insulates.`, { type: "tfm", judge: [0, 1, 1, 1], explain: "because" }, "EN Explanation: a) True because…; b) False because…");

Q(`Question 74: Sharks are fish?
True / False
*True`, { type: "tf", answer: 0 }, "EN *True");

Q(`Question 75: What is the capital of Vietnam?
Answer: Hanoi / Ha Noi`, { type: "sa", options: ["Hanoi / Ha Noi"] }, "EN several accepted answers");

Q(`PART I. Multiple choice
Question 76: How many bits are in one byte?
A. 4
B. 8
C. 16
D. 32
Answer: B

PART II. True / False
Question 77: Read the statements:
a. Metals conduct electricity.
b. Plastic conducts electricity.
Answer: a) True; b) False

PART III. Short answer
Question 78: What is 2 + 2 × 2?
Answer: 6`, { count: 3 }, "EN PART I / II / III headings");

/* ---------- a trailing "(Đúng)" is a verdict, not a tick: per-statement verdicts win whatever the mix ---------- */
Q(`Câu 79: Xét các phát biểu:
a. Kim loại dẫn điện tốt. (Đúng)
b. Nhựa dẫn điện tốt. (Sai)
c. Nước nguyên chất dẫn điện tốt. (Sai)
d. Không khí khô dẫn điện tốt. (Sai)`, { type: "tfm", judge: [0, 1, 1, 1], options: ["Kim loại dẫn điện tốt", "Nhựa dẫn điện tốt", "Nước nguyên chất dẫn điện tốt", "Không khí khô dẫn điện tốt"] }, "only one statement true");

Q(`Câu 80: Xét các phát biểu:
a. Ôn tập ngắt quãng giúp nhớ lâu. — Đúng
b. Học dồn một đêm là cách nhớ tốt nhất. (Sai)
c. Tự kiểm tra giúp phát hiện chỗ hổng. (Đúng)
d. Ngủ đủ giấc hỗ trợ ghi nhớ. – Sai`, { type: "tfm", judge: [0, 1, 0, 1], options: ["Ôn tập ngắt quãng giúp nhớ lâu", "Học dồn một đêm là cách nhớ tốt nhất", "Tự kiểm tra giúp phát hiện chỗ hổng", "Ngủ đủ giấc hỗ trợ ghi nhớ"] }, "dash and bracket verdicts mixed");

Q(`Câu 81: Thủ đô của Úc là?
A. Sydney
B. Canberra (đúng)
C. Melbourne
D. Perth`, { type: "mc", answer: 1, options: ["Sydney", "Canberra", "Melbourne", "Perth"] }, "(đúng) still marks the right option of a multiple-choice question");

/* ---------- more key styles found by a broad sweep ---------- */
const ST4 = ["Kim loại dẫn điện tốt.", "Nhựa dẫn điện tốt.", "Nước nguyên chất dẫn điện tốt.", "Không khí khô dẫn điện tốt."];
Q(`Câu 82: Cho hai phát biểu:
a. ${ST4[0]}
b. ${ST4[1]}
Đáp án: a) Đúng; b) Sai`, { type: "tfm", judge: [0, 1], n: 2, options: ST4.slice(0, 2) }, "two statements, Đáp án: a) Đúng; b) Sai");

Q(`Câu 83: Cho hai phát biểu:
a. ${ST4[0]}
b. ${ST4[1]}
Answer: a-D b-S`, { type: "tfm", judge: [0, 1], n: 2 }, "two statements, Answer: a-D b-S");

Q(`Câu 84: Xét các phát biểu:
${ST4.map((s, i) => "abcd"[i] + ". " + s.slice(0, -1) + (i ? ": Sai" : ": Đúng")).join("\n")}`, { type: "tfm", judge: [0, 1, 1, 1], options: ST4.map(s => s.slice(0, -1)) }, "a. …: Đúng (no space before the colon)");

Q(`Question 85: Read the statements:
${ST4.map((s, i) => "abcd"[i] + ". statement " + i + (i ? " (Wrong)" : " (Correct)")).join("\n")}`, { type: "tfm", judge: [0, 1, 1, 1], options: ST4.map((s, i) => "statement " + i) }, "EN … (Correct) / … (Wrong)");

Q(`Câu 86: Xét các phát biểu:
${ST4.map((s, i) => "abcd"[i] + ". " + s).join("\n")}
Đáp án: 1 0 0 0`, { type: "tfm", judge: [0, 1, 1, 1], options: ST4 }, "Đáp án: 1 0 0 0");

Q(`Câu 87: Năm nào sau đây là năm nhuận?
A. 2021
B. 2022
C. 2023
D. 2024
Đáp án: 2024`, { type: "mc", answer: 3, options: ["2021", "2022", "2023", "2024"] }, "a year as the answer is not a 1 / 0 key");

Q(`Câu 88: Xét các phát biểu:
${ST4.map((s, i) => "abcd"[i] + ". " + s).join("\n")}
Đ S S S`, { type: "tfm", judge: [0, 1, 1, 1], options: ST4 }, "bare key line Đ S S S");

Q(`Câu 89: Xét các phát biểu:
${ST4.map((s, i) => "abcd"[i] + ". " + s).join("\n")}
a Đúng, b Sai, c Sai, d Sai`, { type: "tfm", judge: [0, 1, 1, 1], options: ST4 }, "bare key line a Đúng, b Sai, …");

Q(`Câu 90: Xét các phát biểu:
${ST4.map((s, i) => "abcd"[i] + ". " + s).join("\n")}
Các ý đúng: a`, { type: "tfm", judge: [0, 1, 1, 1], options: ST4 }, "bare key line Các ý đúng: a");

Q(`Câu 91: Xét các phát biểu:
${ST4.map((s, i) => "abcd"[i] + ". " + s).join("\n")}
Đúng: a
Sai: b, c, d`, { type: "tfm", judge: [0, 1, 1, 1], options: ST4 }, "bare key lines Đúng: a / Sai: b, c, d");

Q(`Câu 92: Xét các phát biểu:
${ST4.map((s, i) => "abcd"[i] + ". " + s).join("\n")}
Đ/S: Đ-S-S-S`, { type: "tfm", judge: [0, 1, 1, 1], options: ST4 }, "Đ/S: Đ-S-S-S");

Q(`Câu 93: Chọn phát biểu đúng về nước:
A. Nước sôi ở 100°C ở mực nước biển.
B. Nước là một nguyên tố hóa học.
C. Nước biển đóng băng ở 0°C.
D. Công thức hóa học của nước là
H₂O
Đáp án: D`, { type: "mc", answer: 3, options: ["Nước sôi ở 100°C ở mực nước biển.", "Nước là một nguyên tố hóa học.", "Nước biển đóng băng ở 0°C.", "Công thức hóa học của nước là H₂O"] }, "a second line of the last option is not a key");

Q(`Câu 94: Xét các phát biểu:
${ST4.map((s, i) => "abcd"[i] + ". " + s).join("\n")}
Đáp án: Đ S
S S`, { type: "tfm", judge: [0, 1, 1, 1], options: ST4 }, "Đáp án: Đ S wrapped over S S");

Q(`Câu 95: Xét các phát biểu:
${ST4.map((s, i) => "abcd"[i] + ". " + s).join("\n")}
Đáp án: a) Đúng; b) Sai;
c) Sai; d) Sai
Giải thích: Chỉ kim loại dẫn điện tốt.`, { type: "tfm", judge: [0, 1, 1, 1], options: ST4, explain: "Chỉ kim loại" }, "key wrapped over two lines, then an explanation");

/* ---------- every form the format help (<pre id="fmtQuiz">) shows must keep working ---------- */
Q(`Câu 96: 1 byte bằng bao nhiêu bit?
A. 4
B. 8
C. 16
D. 32
Đ/A: B`, { type: "mc", answer: 1 }, "Đ/A: B");

Q(`Câu 97: 1 byte bằng bao nhiêu bit?
A. 4
B. 8
C. 16
D. 32
Key: B`, { type: "mc", answer: 1 }, "Key: B");

Q(`Câu 98: 1 byte bằng bao nhiêu bit?
A. 4
B. 8
C. 16
D. 32
Correct: B`, { type: "mc", answer: 1 }, "Correct: B");

Q(`Câu 99: 1 byte bằng bao nhiêu bit?
A. 4
B. 8
C. 16
D. 32
Đáp án: 3`, { type: "mc", answer: 2 }, "Đáp án: 3 (option number)");

Q(`Câu 100: 1 byte bằng bao nhiêu bit?
✓ A. 4
B. 8
C. 16
D. 32`, { type: "mc", answer: 0, options: ["4", "8", "16", "32"] }, "✓ A.");

Q(`Câu 101: 1 byte bằng bao nhiêu bit?
A. 4
(x) B. 8
C. 16
D. 32`, { type: "mc", answer: 1, options: ["4", "8", "16", "32"] }, "(x) B.");

Q(`Câu 102: Xét các phát biểu:
${ST4.map((s, i) => "abcd"[i] + ". " + s).join("\n")}
a, c`, { type: "tfm", judge: [0, 1, 0, 1], options: ST4 }, "bare last line a, c");

Q(`Question 103: Read the statements:
${ST4.map((s, i) => "abcd"[i] + ". statement " + i).join("\n")}
Answer: 1 0 0 0`, { type: "tfm", judge: [0, 1, 1, 1] }, "EN Answer: 1 0 0 0");

Q(`Question 104: Read the statements:
${ST4.map((s, i) => "abcd"[i] + ". statement " + i).join("\n")}
Answer: Đ S S S`, { type: "tfm", judge: [0, 1, 1, 1] }, "EN Answer: Đ S S S");

Q(`Question 105: Read the statements:
${ST4.map((s, i) => "abcd"[i] + ". statement " + i).join("\n")}
T F T T`, { type: "tfm", judge: [0, 1, 0, 0] }, "EN bare last line T F T T");

Q(`Question 106: Read the statements:
${ST4.map((s, i) => "abcd"[i] + ". statement " + i).join("\n")}
TFTT`, { type: "tfm", judge: [0, 1, 0, 0] }, "EN bare last line TFTT");

Q(`Question 107: Read the statements:
${ST4.map((s, i) => "abcd"[i] + ". statement " + i).join("\n")}
a, c`, { type: "tfm", judge: [0, 1, 0, 1] }, "EN bare last line a, c");

Q(`Câu 108: Xét các phát biểu:
${ST4.map((s, i) => "abcd"[i] + ". " + s).join("\n")}
ĐSĐĐ`, { type: "tfm", judge: [0, 1, 0, 0], options: ST4 }, "bare last line ĐSĐĐ");

Q(`Câu 109: Xét các phát biểu:
${ST4.map((s, i) => "abcd"[i] + ". " + s).join("\n")}
1 0 0 0`, { type: "tfm", judge: [0, 1, 1, 1], options: ST4 }, "bare last line 1 0 0 0");

/* ---------- not a question ---------- */
Q(`xyz ???
???`, { err: true }, "garbage");
