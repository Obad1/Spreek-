export var state={screen:'today',lessonId:null,gameId:null,versionId:null,session:null,reviewing:false,convId:null,examId:null,filter:'all'};

export function navigate(screen,params){
  state.screen=screen;
  state.lessonId=params&&params.lessonId||null;
  state.gameId=params&&(params.gameId!==undefined?params.gameId:params.game)||null;
  state.versionId=params&&(params.versionId!==undefined?params.versionId:params.version)||null;
  state.session=params&&params.session||null;
  state.reviewing=params&&params.reviewing||false;
  state.convId=params&&params.convId||null;
  state.examId=params&&params.examId||null;
  state.filter=params&&params.filter!==undefined?params.filter:state.filter;
  render();
}
