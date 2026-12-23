import { useEffect } from 'react';
import { HUB_GAMES } from './game-catalog';
import type { AppLanguage } from './i18n';
interface Props {
  onLaunchGame: (gameId: string) => void;
  onSetLanguage: (language: AppLanguage) => void;
  onSetReadAloud: (enabled: boolean) => void;
  language: AppLanguage;
  readAloud: boolean;
}
type Tool = { name:string; title:string; description:string; inputSchema:Record<string,unknown>; annotations?:{readOnlyHint?:boolean}; execute:(input:unknown)=>unknown|Promise<unknown> };
type Context = { registerTool:(tool:Tool, options?:{signal?:AbortSignal})=>void|Promise<void> };
export function WebMcpBridge({onLaunchGame,onSetLanguage,onSetReadAloud,language,readAloud}:Props) {
  useEffect(() => {
    const context=(document as Document & {modelContext?:Context}).modelContext;
    if (!context?.registerTool) return;
    const lifecycle=new AbortController();
    const tools:Tool[]=[
      {name:'agri_wisdom_list_games',title:'List Agri Wisdom games',description:'List available games, categories, durations and learning skills.',inputSchema:{type:'object',properties:{category:{type:'string',enum:['all','core','3d','quick']}},additionalProperties:false},annotations:{readOnlyHint:true},execute(input){const category=(input as {category?:string}|null)?.category??'all';const games=category==='all'?HUB_GAMES:HUB_GAMES.filter(g=>g.category===category);return {brand:'Agri Wisdom',count:games.length,games};}},
      {name:'agri_wisdom_launch_game',title:'Launch a learning game',description:'Launch a listed Agri Wisdom game for the user. Use an id from agri_wisdom_list_games.',inputSchema:{type:'object',properties:{gameId:{type:'string',enum:HUB_GAMES.map(g=>g.id)}},required:['gameId'],additionalProperties:false},annotations:{readOnlyHint:false},execute(input){const id=(input as {gameId?:unknown}|null)?.gameId;const game=typeof id==='string'?HUB_GAMES.find(g=>g.id===id):undefined;if(!game)return {ok:false,error:'Unknown game id; list games first.'};onLaunchGame(game.id);return {ok:true,launched:game.id,title:language==='bn'?game.title:game.titleEn,route:game.route};}},
      {name:'agri_wisdom_set_language',title:'Set hub language',description:'Switch the built-in interface between Bangla and English. Use browser Translate for other languages.',inputSchema:{type:'object',properties:{language:{type:'string',enum:['bn','en']}},required:['language'],additionalProperties:false},annotations:{readOnlyHint:false},execute(input){const next=(input as {language?:unknown}|null)?.language;if(next!=='bn'&&next!=='en')return {ok:false,error:'language must be bn or en'};onSetLanguage(next);return {ok:true,language:next};}},
      {name:'agri_wisdom_set_read_aloud',title:'Set browser read aloud',description:'Enable or disable the browser native SpeechSynthesis narration.',inputSchema:{type:'object',properties:{enabled:{type:'boolean'}},required:['enabled'],additionalProperties:false},annotations:{readOnlyHint:false},execute(input){const enabled=(input as {enabled?:unknown}|null)?.enabled;if(typeof enabled!=='boolean')return {ok:false,error:'enabled must be boolean'};onSetReadAloud(enabled);return {ok:true,readAloud:enabled,engine:'browser SpeechSynthesis'};}},
      {name:'agri_wisdom_get_learning_tools',title:'Get browser learning tools',description:'Report language, speech support and browser translation guidance. Agri Wisdom does not send page text to a translation API.',inputSchema:{type:'object',properties:{},additionalProperties:false},annotations:{readOnlyHint:true},execute(){return {language,readAloud,speechSynthesisAvailable:'speechSynthesis'in window,translation:{provider:'browser',instruction:'Use the browser menu and choose Translate. Chrome Android: ⋮ > Translate. Desktop: translate icon or page context menu.',privacy:'Agri Wisdom does not send page text to a third-party translation service.'}};}}
    ];
    for(const tool of tools){try{void Promise.resolve(context.registerTool(tool,{signal:lifecycle.signal})).catch(error=>console.warn('WebMCP registration failed:',tool.name,error));}catch(error){console.warn('WebMCP registration failed:',tool.name,error);}}
    return ()=>lifecycle.abort();
  },[language,onLaunchGame,onSetLanguage,onSetReadAloud,readAloud]);
  return null;
}
