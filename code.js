// Figma Native Annotations 삭제 플러그인

/**
 * 페이지 내의 모든 노드를 재귀적으로 순회하며 주석을 삭제하는 함수
 * @param {SceneNode | Document | PageNode} node - 현재 처리할 노드
 * @returns {number} 삭제된 주석의 개수
 */
function deleteAnnotationsInNode(node) {
  let deletedCount = 0;
  
  // 1. 노드에 'annotations' 속성이 있는지 확인합니다.
  if ('annotations' in node) {
      try {
          // 삭제 전 주석 개수 확인
          const annotationCount = node.annotations ? node.annotations.length : 0;
          
          // 2. 주석 배열을 빈 배열로 설정하여 해당 노드의 모든 주석을 삭제합니다.
          //    Figma API에서 Native Annotation은 Node의 'annotations' 속성을 통해 관리됩니다.
          node.annotations = [];
          
          deletedCount += annotationCount;
      } catch (e) {
          // 주석 속성이 읽기 전용이거나 접근 권한이 없는 경우 (예: 일부 노드 유형) 무시합니다.
          console.warn(`Could not delete annotations on node ${node.id}: ${e}`);
      }
  }

  // 3. 자식 노드가 있는 경우 재귀적으로 탐색합니다.
  if ("children" in node) {
      for (const child of node.children) {
          deletedCount += deleteAnnotationsInNode(child);
      }
  }
  
  return deletedCount;
}

// 선택된 노드들의 주석 삭제
function clearSelectedAnnotations() {
  const selection = figma.currentPage.selection;
  
  if (selection.length === 0) {
    figma.notify("⚠️ 삭제할 프레임이나 섹션을 선택해주세요.");
    return;
  }
  
  let totalDeletedAnnotations = 0;
  
  for (const node of selection) {
    totalDeletedAnnotations += deleteAnnotationsInNode(node);
  }
  
  if (totalDeletedAnnotations > 0) {
    figma.notify(`✅ 선택된 항목에서 ${totalDeletedAnnotations}개의 annotation이 삭제되었습니다.`);
  } else {
    figma.notify("ℹ️ 선택된 항목에 삭제할 annotation이 없습니다.");
  }
}

// 전체 페이지의 주석 삭제
function clearPageAnnotations() {
  if (!figma.currentPage) {
    figma.notify("⚠️ 현재 페이지를 찾을 수 없습니다.");
    return;
  }
  
  const deletedAnnotations = deleteAnnotationsInNode(figma.currentPage);
  
  if (deletedAnnotations > 0) {
    figma.notify(`✅ 현재 페이지에서 ${deletedAnnotations}개의 annotation이 삭제되었습니다.`);
  } else {
    figma.notify("ℹ️ 현재 페이지에 삭제할 annotation이 없습니다.");
  }
}

// UI에서 메시지 수신 처리
figma.ui.onmessage = (msg) => {
  if (msg.type === 'clear-selected') {
    clearSelectedAnnotations();
  } else if (msg.type === 'clear-page') {
    clearPageAnnotations();
  }
};

// UI 표시
figma.showUI(__html__, { width: 300, height: 330 });