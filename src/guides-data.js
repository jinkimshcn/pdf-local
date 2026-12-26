export const SITE = 'https://jinkimshcn.github.io/pdf-local';
export const BASE_PATH = '/pdf-local/';

export const GUIDES = [
  {
    slug: 'merge-pdf-without-uploading',
    lang: 'en',
    pair: 'merge-pdf-without-uploading-kr',
    tab: 'merge',
    title: 'Merge PDF without uploading',
    h1: 'Merge PDF files without uploading them',
    description: 'Merge PDF files in the browser with no server upload, no account, and no daily limit. Reorder files, check page counts, and download one local PDF',
    lead: 'Online merge tools often send every page to a remote server and then cap free use. PDF Local joins the files in this tab, so contracts, invoices, and IDs stay on the device',
    causesTitle: 'Why people look for a local merge',
    causes: [
      { title: 'Upload sites keep a copy', body: 'A merge that starts with a file picker can still POST the PDF to a server. After the download finishes, it is hard to prove the pages were deleted' },
      { title: 'Free tiers stop after a few jobs', body: 'Some converters allow only a couple of merges per day. A local tool has no queue, no credit, and no account wall' },
      { title: 'File order is easy to get wrong', body: 'Cover, body, and appendix files need a stable order. Seeing page counts before the merge prevents a shuffled packet' }
    ],
    tableTitle: 'Merge symptoms and the local fix',
    tableHeaders: ['Need', 'Risk on an upload site', 'PDF Local fix'],
    tableRows: [
      ['Join two reports', 'Both files leave the device', 'Drop both PDFs, check page counts, merge locally'],
      ['Keep a packet in order', 'The site may sort by name', 'Move files up or down before merge'],
      ['Work offline', 'The job fails without a network', 'The merge runs in the browser tab']
    ],
    howtoTitle: 'How to merge PDFs locally',
    howto: [
      'Open Merge PDFs and drop every file that belongs in the packet',
      'Reorder the list and confirm each page count',
      'Download the merged PDF. The source files never leave this device'
    ],
    faq: [
      { q: 'Does PDF Local upload files to merge them', a: 'No. pdf-lib copies pages in the browser and the download is a local Blob' },
      { q: 'Is there a daily merge limit', a: 'No. Processing stays on the device, so there is no server quota' },
      { q: 'Can I merge more than two PDFs', a: 'Yes. Add as many PDFs as the browser can hold, then set the order' }
    ],
    related: ['split-extract-pdf-pages-local', 'images-to-pdf-local'],
    toolLabel: 'Open Merge PDFs'
  },
  {
    slug: 'merge-pdf-without-uploading-kr',
    lang: 'ko',
    pair: 'merge-pdf-without-uploading',
    tab: 'merge',
    title: '업로드 없이 PDF 병합',
    h1: '서버에 올리지 않고 PDF 병합하기',
    description: '브라우저에서 PDF를 합칩니다. 서버 업로드, 계정, 하루 사용 제한이 없고 파일 순서와 페이지 수를 확인한 뒤 저장합니다',
    lead: '온라인 병합 도구는 페이지를 원격 서버로 보낸 뒤 무료 횟수를 막는 경우가 많습니다. PDF Local은 이 탭 안에서 파일을 합치므로 계약서, 청구서, 신분증 사본이 기기에 남습니다',
    causesTitle: '로컬 병합이 필요한 이유',
    causes: [
      { title: '업로드 사이트에 사본이 남을 수 있음', body: '파일 선택으로 시작해도 PDF가 서버로 전송될 수 있습니다. 다운로드가 끝난 뒤 페이지가 삭제됐는지 확인하기 어렵습니다' },
      { title: '무료 한도가 금방 끝남', body: '일부 변환기는 하루에 몇 번만 병합을 허용합니다. 로컬 도구에는 대기열, 크레딧, 계정 벽이 없습니다' },
      { title: '파일 순서가 쉽게 어긋남', body: '표지, 본문, 첨부 파일은 순서가 중요합니다. 병합 전에 페이지 수를 보면 패킷이 섞이는 일을 줄일 수 있습니다' }
    ],
    tableTitle: '병합 상황과 로컬 해결',
    tableHeaders: ['필요한 작업', '업로드 사이트의 위험', 'PDF Local 해결'],
    tableRows: [
      ['보고서 두 개 합치기', '두 파일이 기기 밖으로 나감', 'PDF를 놓고 페이지 수를 확인한 뒤 로컬에서 병합'],
      ['패킷 순서 유지', '사이트가 이름순으로 정렬할 수 있음', '병합 전에 파일을 위아래로 이동'],
      ['오프라인 작업', '네트워크가 없으면 실패', '브라우저 탭 안에서 병합']
    ],
    howtoTitle: '로컬에서 PDF를 병합하는 순서',
    howto: [
      'PDF 병합 탭을 열고 패킷에 넣을 파일을 모두 놓습니다',
      '목록 순서를 바꾸고 각 파일의 페이지 수를 확인합니다',
      '병합된 PDF를 받습니다. 원본 파일은 이 기기 밖으로 나가지 않습니다'
    ],
    faq: [
      { q: 'PDF Local이 병합을 위해 파일을 업로드하나요', a: '아니요. pdf-lib가 브라우저에서 페이지를 복사하고 다운로드는 로컬 Blob입니다' },
      { q: '하루 병합 제한이 있나요', a: '없습니다. 처리가 기기 안에서 끝나므로 서버 할당량이 없습니다' },
      { q: 'PDF를 두 개보다 많이 합칠 수 있나요', a: '가능합니다. 브라우저가 담을 수 있는 만큼 추가한 뒤 순서를 정하면 됩니다' }
    ],
    related: ['split-extract-pdf-pages-local-kr', 'images-to-pdf-local-kr'],
    toolLabel: 'PDF 병합 열기'
  },
  {
    slug: 'split-extract-pdf-pages-local',
    lang: 'en',
    pair: 'split-extract-pdf-pages-local-kr',
    tab: 'split',
    title: 'Split and extract PDF pages locally',
    h1: 'Split and extract PDF pages on this device',
    description: 'Extract PDF pages or split every page locally. Use ranges such as 1-3, 5, 8-10, preview thumbnails, and download a clean PDF with no upload',
    lead: 'A long scan often contains pages you do not want to send. Local extract keeps the source file here and writes only the pages you name',
    causesTitle: 'Why extract beats a full-file upload',
    causes: [
      { title: 'The packet holds extra pages', body: 'A signed PDF may include blank backs, cover sheets, or pages meant for another person. Extracting a range keeps the share small' },
      { title: 'Range syntax is easy to mistype', body: 'A local parser can reject 0, a page past the end, or a broken token before any file is written' },
      { title: 'Split-all creates many files', body: 'When every page must stand alone, a local zip of one-page PDFs avoids uploading the original again' }
    ],
    tableTitle: 'Extract options',
    tableHeaders: ['Goal', 'Range or action', 'Result'],
    tableRows: [
      ['Keep the first chapter', '1-3, 5', 'One PDF with those pages in that order'],
      ['Drop a bad scan', 'Select the page, then delete', 'A new PDF without that page'],
      ['One file per page', 'Split every page', 'A zip of single-page PDFs']
    ],
    howtoTitle: 'How to extract pages locally',
    howto: [
      'Open Split and Extract Pages and load the PDF',
      'Check thumbnails, then type a range such as 1-3, 5, 8-10 or select pages',
      'Extract, delete, or split every page, then download the result'
    ],
    faq: [
      { q: 'Which range formats work', a: 'Use commas and hyphens, for example 1-3, 5, 8-10. Pages are numbered from 1' },
      { q: 'Does extract change the original file', a: 'No. The download is a new PDF. The file you opened stays as it was' },
      { q: 'Can I split every page without a server', a: 'Yes. Each page is copied into its own PDF and packed into a local zip' }
    ],
    related: ['delete-reorder-pdf-pages-local', 'merge-pdf-without-uploading'],
    toolLabel: 'Open Split and Extract Pages'
  },
  {
    slug: 'split-extract-pdf-pages-local-kr',
    lang: 'ko',
    pair: 'split-extract-pdf-pages-local',
    tab: 'split',
    title: 'PDF 페이지 로컬 분할·추출',
    h1: '이 기기에서 PDF 페이지 분할하고 추출하기',
    description: 'PDF 페이지를 추출하거나 페이지마다 나눕니다. 1-3, 5, 8-10 같은 범위, 미리보기, 업로드 없는 새 PDF 저장을 지원합니다',
    lead: '긴 스캔에는 보내고 싶지 않은 페이지가 섞여 있는 경우가 많습니다. 로컬 추출은 원본을 여기에 두고 지정한 페이지만 새 파일로 씁니다',
    causesTitle: '전체 파일 업로드보다 추출이 나은 이유',
    causes: [
      { title: '패킷에 불필요한 페이지가 있음', body: '서명된 PDF에 빈 뒷면, 표지, 다른 사람용 페이지가 들어 있을 수 있습니다. 범위를 추출하면 공유 파일이 작아집니다' },
      { title: '범위 문법을 잘못 쓰기 쉬움', body: '로컬 파서는 0, 끝 페이지를 넘는 번호, 깨진 토큰을 파일을 쓰기 전에 거절할 수 있습니다' },
      { title: '전체 분할은 파일이 많아짐', body: '페이지마다 따로 있어야 하면 원본을 다시 올리지 않고 한 페이지 PDF zip을 만들 수 있습니다' }
    ],
    tableTitle: '추출 방법',
    tableHeaders: ['목표', '범위 또는 동작', '결과'],
    tableRows: [
      ['앞 장만 남기기', '1-3, 5', '해당 페이지만 그 순서로 담은 PDF'],
      ['잘못된 스캔 빼기', '페이지를 고른 뒤 삭제', '그 페이지가 없는 새 PDF'],
      ['페이지마다 파일', '페이지마다 PDF로 분할', '한 페이지 PDF zip']
    ],
    howtoTitle: '로컬에서 페이지를 추출하는 순서',
    howto: [
      '분할·페이지 추출 탭에서 PDF를 불러옵니다',
      '미리보기를 확인한 뒤 1-3, 5, 8-10 같은 범위를 입력하거나 페이지를 고릅니다',
      '추출, 삭제, 또는 페이지마다 분할한 뒤 결과를 받습니다'
    ],
    faq: [
      { q: '어떤 범위 형식을 쓰나요', a: '쉼표와 하이픈을 씁니다. 예: 1-3, 5, 8-10. 페이지 번호는 1부터입니다' },
      { q: '추출하면 원본 파일이 바뀌나요', a: '아니요. 다운로드는 새 PDF입니다. 연 파일은 그대로입니다' },
      { q: '서버 없이 페이지마다 나눌 수 있나요', a: '가능합니다. 각 페이지를 자기 PDF로 복사한 뒤 로컬 zip으로 묶습니다' }
    ],
    related: ['delete-reorder-pdf-pages-local-kr', 'merge-pdf-without-uploading-kr'],
    toolLabel: '분할·페이지 추출 열기'
  },
  {
    slug: 'delete-reorder-pdf-pages-local',
    lang: 'en',
    pair: 'delete-reorder-pdf-pages-local-kr',
    tab: 'organize',
    title: 'Delete and reorder PDF pages offline',
    h1: 'Delete and reorder PDF pages offline',
    description: 'Delete unwanted PDF pages and reorder the rest offline. Preview each page, move it into place, and export a clean PDF with no upload',
    lead: 'A scanner or export can leave blank pages, duplicate covers, or a chapter in the wrong place. Offline organize rewrites the page order without sending the file away',
    causesTitle: 'Common page-order problems',
    causes: [
      { title: 'Blank pages from duplex scans', body: 'A double-sided scan often inserts empty backs. Deleting those pages locally keeps the packet readable' },
      { title: 'Chapters land out of order', body: 'Merged exports sometimes place an appendix before the body. Reorder moves the page, not just the thumbnail' },
      { title: 'Desktop tools need an install', body: 'A locked-down laptop may block new software. A browser tab can still rewrite page order' }
    ],
    tableTitle: 'Delete and reorder actions',
    tableHeaders: ['Problem', 'Local action', 'Export'],
    tableRows: [
      ['Blank page 4', 'Delete page 4 in Split, or drop it from the order', 'PDF without that page'],
      ['Cover is last', 'Move the cover to the first slot', 'PDF with the cover first'],
      ['Need a new sequence', 'Move pages up or down until the labels match', 'One rewritten PDF']
    ],
    howtoTitle: 'How to delete and reorder pages offline',
    howto: [
      'Load the PDF in Rotate and Reorder Pages, or delete pages in Split and Extract',
      'Move pages into the needed order and confirm the thumbnails',
      'Export the updated PDF. The original file is unchanged'
    ],
    faq: [
      { q: 'Can I delete pages without Adobe Acrobat', a: 'Yes. Select the pages to drop, then download a new PDF that omits them' },
      { q: 'Does reorder work offline', a: 'Yes. After the app assets load, page moves and export stay in the tab' },
      { q: 'Will deleting a page shrink the file', a: 'Usually yes, because the unused page objects are left out of the new PDF' }
    ],
    related: ['rotate-pdf-pages-local', 'split-extract-pdf-pages-local'],
    toolLabel: 'Open Rotate and Reorder Pages'
  },
  {
    slug: 'delete-reorder-pdf-pages-local-kr',
    lang: 'ko',
    pair: 'delete-reorder-pdf-pages-local',
    tab: 'organize',
    title: '오프라인 PDF 페이지 삭제·재정렬',
    h1: '오프라인에서 PDF 페이지를 삭제하고 재정렬하기',
    description: '필요 없는 PDF 페이지를 지우고 나머지를 오프라인에서 재정렬합니다. 미리보기 후 위치를 옮기고 업로드 없이 새 PDF를 저장합니다',
    lead: '스캐너나 내보내기는 빈 페이지, 중복 표지, 잘못된 장 순서를 남길 수 있습니다. 오프라인 정리는 파일을 보내지 않고 페이지 순서를 다시 씁니다',
    causesTitle: '자주 생기는 페이지 순서 문제',
    causes: [
      { title: '양면 스캔의 빈 페이지', body: '양면 스캔은 빈 뒷면을 넣는 경우가 많습니다. 그 페이지를 로컬에서 지우면 패킷을 읽기 쉽습니다' },
      { title: '장이 뒤섞임', body: '병합 내보내기는 부록을 본문 앞에 두는 경우가 있습니다. 재정렬은 미리보기가 아니라 실제 페이지를 옮깁니다' },
      { title: '데스크톱 도구 설치가 막힘', body: '잠긴 노트북은 새 프로그램 설치를 막을 수 있습니다. 브라우저 탭만으로도 페이지 순서를 다시 쓸 수 있습니다' }
    ],
    tableTitle: '삭제와 재정렬',
    tableHeaders: ['문제', '로컬 동작', '저장 결과'],
    tableRows: [
      ['4페이지가 빈 장', '분할 탭에서 4페이지 삭제, 또는 순서에서 제외', '그 페이지가 없는 PDF'],
      ['표지가 맨 뒤', '표지를 첫 칸으로 이동', '표지가 앞에 있는 PDF'],
      ['새 순서가 필요', '라벨이 맞을 때까지 위아래 이동', '다시 쓴 PDF 하나']
    ],
    howtoTitle: '오프라인에서 페이지를 삭제하고 재정렬하는 순서',
    howto: [
      '회전·페이지 재정렬 탭에서 PDF를 불러오거나, 분할·추출 탭에서 페이지를 삭제합니다',
      '필요한 순서로 페이지를 옮기고 미리보기를 확인합니다',
      '수정한 PDF를 받습니다. 원본 파일은 바뀌지 않습니다'
    ],
    faq: [
      { q: 'Acrobat 없이 페이지를 삭제할 수 있나요', a: '가능합니다. 뺄 페이지를 고른 뒤 그 페이지가 빠진 새 PDF를 받으면 됩니다' },
      { q: '재정렬이 오프라인에서도 되나요', a: '됩니다. 앱 자원이 로드된 뒤에는 페이지 이동과 저장이 탭 안에서 끝납니다' },
      { q: '페이지를 지우면 파일 크기가 줄어드나요', a: '대체로 그렇습니다. 쓰지 않는 페이지 객체가 새 PDF에 들어가지 않기 때문입니다' }
    ],
    related: ['rotate-pdf-pages-local-kr', 'split-extract-pdf-pages-local-kr'],
    toolLabel: '회전·페이지 재정렬 열기'
  },
  {
    slug: 'rotate-pdf-pages-local',
    lang: 'en',
    pair: 'rotate-pdf-pages-local-kr',
    tab: 'organize',
    title: 'Rotate PDF pages permanently locally',
    h1: 'Rotate PDF pages permanently on this device',
    description: 'Rotate PDF pages 90, 180, or 270 degrees and save the change in the file. Preview each page, rotate one page or all pages, and download locally',
    lead: 'A phone scan often lands sideways. A viewer can rotate the display, but the next person still sees the original angle unless the page rotation is written into the PDF',
    causesTitle: 'Why a saved rotation matters',
    causes: [
      { title: 'Viewers forget a temporary turn', body: 'Rotating in a reader may last only for that session. Writing /Rotate into the page keeps the angle in every app' },
      { title: 'Only some pages are sideways', body: 'A mixed packet can have one landscape sheet. Per-page rotation avoids turning the pages that were already upright' },
      { title: 'Upload rotators see the scan', body: 'A phone photo of a document can include names and addresses. Local rotate keeps those pixels on the device' }
    ],
    tableTitle: 'Rotation choices',
    tableHeaders: ['What you see', 'Turn', 'Saved result'],
    tableRows: [
      ['Page is on its side', '90 degrees left or right', 'Upright page in the downloaded PDF'],
      ['Page is upside down', '180 degrees', 'Text reads top to bottom again'],
      ['Every page is sideways', 'Rotate all pages', 'The whole file shares the new angle']
    ],
    howtoTitle: 'How to rotate PDF pages locally',
    howto: [
      'Open Rotate and Reorder Pages and load the PDF',
      'Rotate one page or all pages by 90, 180, or 270 degrees and check the thumbnails',
      'Download the updated PDF so the rotation is stored in the file'
    ],
    faq: [
      { q: 'Is the rotation permanent', a: 'Yes. The export writes the page rotation into the PDF, so other readers open it at the new angle' },
      { q: 'Can I rotate only one page', a: 'Yes. Each page card has its own rotate controls' },
      { q: 'Does rotate upload the scan', a: 'No. Thumbnails and the rewritten PDF stay in the browser' }
    ],
    related: ['delete-reorder-pdf-pages-local', 'split-extract-pdf-pages-local'],
    toolLabel: 'Open Rotate and Reorder Pages'
  },
  {
    slug: 'rotate-pdf-pages-local-kr',
    lang: 'ko',
    pair: 'rotate-pdf-pages-local',
    tab: 'organize',
    title: 'PDF 페이지 로컬 영구 회전',
    h1: '이 기기에서 PDF 페이지를 영구 회전하기',
    description: 'PDF 페이지를 90, 180, 270도 회전하고 파일에 저장합니다. 페이지별 또는 전체 회전 후 로컬에서 받습니다',
    lead: '휴대폰 스캔은 옆으로 누운 경우가 많습니다. 뷰어에서 화면만 돌리면 다음 사람은 원래 각도를 봅니다. 페이지 회전값을 PDF에 써야 유지됩니다',
    causesTitle: '저장되는 회전이 필요한 이유',
    causes: [
      { title: '뷰어의 임시 회전은 사라짐', body: '리더에서 돌린 각도는 그 세션에만 남을 수 있습니다. 페이지에 /Rotate를 쓰면 다른 앱에서도 같은 각도가 유지됩니다' },
      { title: '일부 페이지만 누워 있음', body: '섞인 패킷에는 가로 장표가 한 장만 있을 수 있습니다. 페이지별 회전은 이미 바로 선 페이지를 건드리지 않습니다' },
      { title: '업로드 회전기는 스캔을 봄', body: '문서 사진에는 이름과 주소가 들어 있을 수 있습니다. 로컬 회전은 그 픽셀을 기기에 둡니다' }
    ],
    tableTitle: '회전 선택',
    tableHeaders: ['보이는 상태', '회전', '저장 결과'],
    tableRows: [
      ['페이지가 옆으로 누움', '왼쪽 또는 오른쪽 90도', '받은 PDF에서 바로 선 페이지'],
      ['페이지가 뒤집힘', '180도', '글자가 다시 위에서 아래로 읽힘'],
      ['모든 페이지가 누움', '전체 회전', '파일 전체가 새 각도를 가짐']
    ],
    howtoTitle: '로컬에서 PDF 페이지를 회전하는 순서',
    howto: [
      '회전·페이지 재정렬 탭에서 PDF를 불러옵니다',
      '한 페이지 또는 전체를 90, 180, 270도 회전하고 미리보기를 확인합니다',
      '수정한 PDF를 받아 회전값이 파일에 저장되게 합니다'
    ],
    faq: [
      { q: '회전이 영구적인가요', a: '그렇습니다. 저장할 때 페이지 회전값을 PDF에 쓰므로 다른 리더도 새 각도로 엽니다' },
      { q: '한 페이지만 회전할 수 있나요', a: '가능합니다. 각 페이지 카드에 회전 버튼이 있습니다' },
      { q: '회전할 때 스캔이 업로드되나요', a: '아니요. 미리보기와 다시 쓴 PDF는 브라우저 안에 남습니다' }
    ],
    related: ['delete-reorder-pdf-pages-local-kr', 'split-extract-pdf-pages-local-kr'],
    toolLabel: '회전·페이지 재정렬 열기'
  },
  {
    slug: 'images-to-pdf-local',
    lang: 'en',
    pair: 'images-to-pdf-local-kr',
    tab: 'img2pdf',
    title: 'Convert JPG and PNG images to PDF locally',
    h1: 'Convert JPG, PNG, and WebP images to PDF locally',
    description: 'Turn JPG, PNG, and WebP images into a multi-page PDF in the browser. Choose A4, US Letter, or fit-to-image, set a margin, and download with no upload',
    lead: 'Phone photos of receipts, whiteboards, and signed pages often need to become one PDF. A local converter keeps those photos off a remote queue',
    causesTitle: 'Why image-to-PDF should stay local',
    causes: [
      { title: 'Photos hold private detail', body: 'A receipt or ID photo can include names, amounts, and numbers. Uploading the set exposes more than the final PDF needs to' },
      { title: 'Page size changes the print', body: 'A4 and US Letter add margins for printers. Fit-to-image keeps the photo edge to edge when print size does not matter' },
      { title: 'Order follows the story', body: 'Front, back, and extra shots need a sequence. Reorder before export so the PDF reads in the same order as the photos' }
    ],
    tableTitle: 'Image to PDF choices',
    tableHeaders: ['Input', 'Setting', 'Output'],
    tableRows: [
      ['JPG receipt photos', 'A4 with a 10 mm margin', 'Printable multi-page PDF'],
      ['PNG screenshots', 'US Letter', 'Letter-size pages with the image centered'],
      ['WebP phone shots', 'Fit to image', 'Each page matches the photo plus margin']
    ],
    howtoTitle: 'How to convert images to PDF locally',
    howto: [
      'Open Images to PDF and drop PNG, JPG, or WebP files',
      'Choose A4, US Letter, or fit-to-image, set the margin, and reorder the list',
      'Create the PDF and download it. The photos stay on this device'
    ],
    faq: [
      { q: 'Which image types work', a: 'PNG, JPG, and WebP. WebP is decoded in the browser and stored as a page image' },
      { q: 'Can each photo become its own page', a: 'Yes. The tool writes one page per image in the list order' },
      { q: 'Does conversion upload the photos', a: 'No. Decoding and PDF writing both run in the tab' }
    ],
    related: ['merge-pdf-without-uploading', 'remove-pdf-metadata-page-numbers'],
    toolLabel: 'Open Images to PDF'
  },
  {
    slug: 'images-to-pdf-local-kr',
    lang: 'ko',
    pair: 'images-to-pdf-local',
    tab: 'img2pdf',
    title: 'JPG PNG 이미지를 로컬에서 PDF로 변환',
    h1: 'JPG, PNG, WebP 이미지를 로컬에서 PDF로 변환하기',
    description: '브라우저에서 JPG, PNG, WebP를 여러 장 PDF로 만듭니다. A4, US Letter, 이미지 맞춤, 여백을 고르고 업로드 없이 저장합니다',
    lead: '영수증, 화이트보드, 서명 페이지 사진은 하나의 PDF가 필요한 경우가 많습니다. 로컬 변환기는 그 사진을 원격 대기열에 올리지 않습니다',
    causesTitle: '이미지 PDF 변환을 로컬에서 해야 하는 이유',
    causes: [
      { title: '사진에 민감한 내용이 있음', body: '영수증이나 신분증 사진에는 이름, 금액, 번호가 들어 있을 수 있습니다. 세트를 업로드하면 최종 PDF보다 더 많은 정보가 노출됩니다' },
      { title: '용지 크기가 인쇄를 바꿈', body: 'A4와 US Letter는 인쇄용 여백을 둡니다. 인쇄 크기가 중요하지 않으면 이미지 맞춤이 사진 가장자리를 유지합니다' },
      { title: '순서가 내용을 따름', body: '앞면, 뒷면, 추가 사진은 순서가 있습니다. 내보내기 전에 재정렬하면 PDF가 사진과 같은 순서로 읽힙니다' }
    ],
    tableTitle: '이미지 PDF 선택',
    tableHeaders: ['입력', '설정', '결과'],
    tableRows: [
      ['JPG 영수증 사진', 'A4, 여백 10 mm', '인쇄 가능한 여러 장 PDF'],
      ['PNG 스크린샷', 'US Letter', '이미지가 가운데 있는 Letter 페이지'],
      ['WebP 휴대폰 사진', '이미지에 맞춤', '사진 크기와 여백에 맞춘 페이지']
    ],
    howtoTitle: '로컬에서 이미지를 PDF로 바꾸는 순서',
    howto: [
      '이미지 → PDF 탭에서 PNG, JPG, WebP 파일을 놓습니다',
      'A4, US Letter, 또는 이미지 맞춤을 고르고 여백을 정한 뒤 목록 순서를 바꿉니다',
      'PDF를 만들어 받습니다. 사진은 이 기기에 남습니다'
    ],
    faq: [
      { q: '어떤 이미지 형식을 쓰나요', a: 'PNG, JPG, WebP입니다. WebP는 브라우저에서 디코드한 뒤 페이지 이미지로 넣습니다' },
      { q: '사진마다 한 페이지가 되나요', a: '그렇습니다. 목록 순서대로 이미지 하나당 페이지 하나를 씁니다' },
      { q: '변환할 때 사진이 업로드되나요', a: '아니요. 디코드와 PDF 작성 모두 탭 안에서 실행됩니다' }
    ],
    related: ['merge-pdf-without-uploading-kr', 'remove-pdf-metadata-page-numbers-kr'],
    toolLabel: '이미지 → PDF 열기'
  },
  {
    slug: 'remove-pdf-metadata-page-numbers',
    lang: 'en',
    pair: 'remove-pdf-metadata-page-numbers-kr',
    tab: 'clean',
    title: 'Remove PDF metadata and add page numbers',
    h1: 'Remove PDF metadata and add page numbers locally',
    description: 'Inspect and wipe PDF Title, Author, Subject, Creator, Producer, Keywords, and dates, then optionally stamp page numbers such as 1 / N or Page 1',
    lead: 'A PDF can carry the author name, software, and timestamps even after the visible pages look clean. Local wipe clears those fields before the file is shared',
    causesTitle: 'What metadata can reveal',
    causes: [
      { title: 'Author and creator fields travel with the file', body: 'Office exports often write a user name and the app that made the PDF. Those strings remain until they are cleared' },
      { title: 'Dates show when a draft moved', body: 'Creation and modification dates can reveal an internal timeline. A privacy pass removes them with the other Info fields' },
      { title: 'Shared packets need page numbers', body: 'After pages are merged or extracted, printed copies are easier to cite with 1 / N or Page 1 in the footer' }
    ],
    tableTitle: 'Clean and stamp options',
    tableHeaders: ['Field or mark', 'Why it matters', 'Local action'],
    tableRows: [
      ['Title, Author, Subject, Keywords', 'May name a person or project', 'Inspect, then wipe'],
      ['Creator, Producer, dates', 'May name software and a timeline', 'Clear the Info dictionary'],
      ['Footer numbers', 'Help readers cite a page', 'Stamp 1 / N or Page 1']
    ],
    howtoTitle: 'How to strip metadata and add page numbers',
    howto: [
      'Open Strip Metadata and Add Page Numbers and load the PDF',
      'Inspect the metadata table, keep wipe enabled, and optionally turn on page numbers with format, position, and size',
      'Download the cleaned PDF. The inspect and rewrite steps stay in the browser'
    ],
    faq: [
      { q: 'Which metadata fields are removed', a: 'Title, Author, Subject, Creator, Producer, Keywords, CreationDate, and ModificationDate, plus the XMP metadata stream when present' },
      { q: 'Can I add page numbers without wiping metadata', a: 'Yes. Turn wipe off if you only want numbers, or leave wipe on for a privacy pass' },
      { q: 'Does cleaning upload the PDF', a: 'No. Inspect, wipe, and stamp all run with pdf-lib in the tab' }
    ],
    related: ['merge-pdf-without-uploading', 'images-to-pdf-local'],
    toolLabel: 'Open Strip Metadata and Page Numbers'
  },
  {
    slug: 'remove-pdf-metadata-page-numbers-kr',
    lang: 'ko',
    pair: 'remove-pdf-metadata-page-numbers',
    tab: 'clean',
    title: 'PDF 메타데이터 삭제와 쪽번호',
    h1: '로컬에서 PDF 메타데이터를 지우고 쪽번호 넣기',
    description: 'PDF의 Title, Author, Subject, Creator, Producer, Keywords, 날짜를 확인하고 지운 뒤 1 / N 또는 Page 1 쪽번호를 넣을 수 있습니다',
    lead: '보이는 페이지가 깨끗해도 PDF에는 작성자, 프로그램, 시각이 남을 수 있습니다. 로컬 삭제는 파일을 공유하기 전에 그 필드를 비웁니다',
    causesTitle: '메타데이터가 드러낼 수 있는 정보',
    causes: [
      { title: 'Author와 Creator가 파일과 함께 이동', body: '오피스 내보내기는 사용자 이름과 PDF를 만든 앱을 적는 경우가 많습니다. 지우기 전까지 그 문자열이 남습니다' },
      { title: '날짜가 초안 이동 시각을 보여 줌', body: '생성·수정 시각은 내부 일정을 드러낼 수 있습니다. 개인정보 정리는 다른 Info 필드와 함께 날짜를 제거합니다' },
      { title: '공유 패킷에는 쪽번호가 필요', body: '페이지를 합치거나 추출한 뒤에는 인쇄본에 1 / N 또는 Page 1이 있으면 인용하기 쉽습니다' }
    ],
    tableTitle: '정리와 쪽번호 선택',
    tableHeaders: ['필드 또는 표시', '중요한 이유', '로컬 동작'],
    tableRows: [
      ['Title, Author, Subject, Keywords', '사람이나 프로젝트 이름이 될 수 있음', '확인한 뒤 삭제'],
      ['Creator, Producer, 날짜', '프로그램과 일정이 드러날 수 있음', 'Info 사전 비우기'],
      ['바닥글 번호', '페이지를 인용하기 쉽게 함', '1 / N 또는 Page 1 찍기']
    ],
    howtoTitle: '메타데이터를 지우고 쪽번호를 넣는 순서',
    howto: [
      '메타데이터 삭제·쪽번호 탭에서 PDF를 불러옵니다',
      '메타데이터 표를 확인하고 삭제를 켠 뒤, 필요하면 형식·위치·크기로 쪽번호를 켭니다',
      '정리한 PDF를 받습니다. 확인과 다시 쓰기는 브라우저 안에서 끝납니다'
    ],
    faq: [
      { q: '어떤 메타데이터 필드가 지워지나요', a: 'Title, Author, Subject, Creator, Producer, Keywords, CreationDate, ModificationDate와, 있으면 XMP 메타데이터 스트림입니다' },
      { q: '메타데이터를 지우지 않고 쪽번호만 넣을 수 있나요', a: '가능합니다. 번호만 필요하면 삭제를 끄고, 개인정보 정리가 필요하면 삭제를 켜 두면 됩니다' },
      { q: '정리할 때 PDF가 업로드되나요', a: '아니요. 확인, 삭제, 쪽번호 모두 탭 안의 pdf-lib로 실행됩니다' }
    ],
    related: ['merge-pdf-without-uploading-kr', 'images-to-pdf-local-kr'],
    toolLabel: '메타데이터 삭제·쪽번호 열기'
  }
];

export function getGuide(slug) {
  return GUIDES.find((guide) => guide.slug === slug) || null;
}
