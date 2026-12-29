import {readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';

// An independently hosted tool, listed alongside CMS projects only in the built public site.
const studio = {
  "id": 6,
  "name": "提示词工作台",
  "desc": "一句话生成专业提示词，引用项目旧稿继续优化。按事项对比版本，从 220 条社区提示词中挑一条，填空就能用。",
  "status": "已完成",
  "type": "AI 工具",
  "text": "",
  "body": "",
  "coverFile": {
    "url": "assets/prompt-studio-006.png",
    "alt": "夕阳下的纸船与远山"
  },
  "detailFiles": [],
  "links": [],
  "relatedArticleIds": [
    5
  ],
  "createdAt": "2026-12-24T15:00:00Z",
  "updatedAt": "2026-12-29T11:06:13Z",
  "publishedAt": "2026-12-24T15:00:00Z"
};
export async function project006(output){
 const file=resolve(output,'content.json');
 const catalog=JSON.parse(await readFile(file,'utf8'));
 const found=catalog.projects.find(item=>item.id===studio.id);
 if (!found) catalog.projects.push({...studio,studioPath:'/prompt/'});
 else if (!/提示词工作台/.test(found.name||'')) {
   console.warn('CMS has its own project 006. Keeping that entry and publishing /prompt/ independently.');
   return;
 }
 // Preserve any CMS changes and all other content. No write to the repository content file.
 if (found) found.studioPath='/prompt/';
 await writeFile(file,JSON.stringify(catalog));
}
