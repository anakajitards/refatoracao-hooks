README.txt

No começo eu percebi que algumas funções estavam muito parecidas, principalmente na parte de erro, loading e fetch.
Então eu tentei deixar o código menos repetitivo e mais organizado.

Criei uma função para ajudar nas requisições da API e outra para evitar repetir try/catch e submitting nas funções.
Também usei useCallback nas funções do hook para evitar recriações desnecessárias.

Outra mudança que fiz foi atualizar as tarefas direto no estado, sem precisar carregar tudo da API novamente depois de cada ação.
Eu pensei em separar em mais arquivos, mas preferi deixar tudo no mesmo hook porque achei mais simples de entender e manter.
