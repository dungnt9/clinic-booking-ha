# Website chậm 1,9 giây mà cảnh báo không kêu

**Ngày:** 28/12/2026, khi thử cảnh báo mới `SiteSlow` trên VM

- **Triệu chứng:** khoá bảng để mỗi yêu cầu mất khoảng 1,9 giây, ngưỡng là 1 giây, chờ 320 giây vẫn không có
  cảnh báo. Unit test của luật này xanh.
- **Nguyên nhân:** `haproxy_backend_response_time_average_seconds` là trung bình của **1024 yêu cầu gần nhất**, không
  phải của vài phút gần nhất. Phòng khám ít khách nên con số bò rất chậm: sau 5 phút mới tới 0,52 giây.
  Unit test không thấy, vì nó tự bịa ra số liệu nhảy thẳng lên 3 giây.
- **Khắc phục:** bỏ luật này. Muốn làm đúng thì API phải tự đo thời gian (histogram); hiện chưa cần, vì yêu cầu kẹt
  quá 30 giây thành lỗi 504 và `SiteReturnsErrors` bắt được.
- **Bài học:** unit test chỉ chứng minh công thức đúng. Phải gây lỗi thật mới biết số liệu có nghĩa như mình tưởng.
