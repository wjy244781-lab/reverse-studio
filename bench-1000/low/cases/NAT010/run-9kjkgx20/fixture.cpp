#define API extern "C" __declspec(dllexport)
enum class State { Field, Quoted, Closing };
API int columns(const char *line){
    State s=State::Field; int n=1;
    for(;*line;line++){
        switch(s){
            case State::Field:
                if(*line=='"') s=State::Quoted;
                else if(*line==',') n++;
                break;
            case State::Quoted:if(*line=='"')s=State::Closing;break;
            case State::Closing:
                if(*line=='"') s=State::Quoted;
                else if(*line==','){n++;s=State::Field;}
                else return -1;
        }
    }
    return s==State::Quoted ? -1:n;
}
