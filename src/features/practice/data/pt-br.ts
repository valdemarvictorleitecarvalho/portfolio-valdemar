import type { PracticeText } from '../model/practice-text';

export const ptBr: PracticeText = {
  heading: 'Como eu trabalho',
  ems: 9.93,
  lead: 'Acompanhe uma mudança, do primeiro teste até o merge. Tudo aqui roda no seu navegador.',
  test: {
    title: 'O teste vem primeiro',
    text: 'Escrevo o teste antes do código e vejo ele falhar. Se ele nunca falhou, não sei o que ele protege. O backend do VSentinel foi feito assim e tem 98% de cobertura de testes.',
    actions: {
      written: 'Rodar o teste',
      failed: 'Escrever o código',
      coded: 'Rodar de novo',
      passed: 'Recomeçar',
    },
    notes: {
      written: 'A função ainda está vazia.',
      failed: 'Ótimo. Agora sei o que o teste protege.',
      coded: 'Uma linha, só o que o teste pede.',
      passed: '1 teste passou.',
    },
  },
  port: {
    title: 'As regras ficam no meio',
    text: 'Isso é arquitetura hexagonal. A regra sabe que precisa de um revisor, mas nunca sabe qual. No VSentinel, toda ferramenta de IA encaixa na mesma porta, então uma nova não muda nenhuma regra.',
    choose: 'Encaixe um revisor',
    fake: 'O falso, do teste',
    rule: 'regra',
    plugged: '{tool} está na porta. A regra não mudou.',
  },
  autofix: {
    title: 'Quem aprova é o código',
    text: 'Na VTEX, estou construindo o dk-pr-auto-fix, um GitHub App que corrige comentários pequenos de review sem sair do pull request. O modelo escreve um plano. Regras em código decidem se ele pode rodar, então um texto dentro do pull request não consegue se aprovar. O que é arriscado, como segurança e dependências, nem chega ao modelo.',
    status:
      'Em andamento. Hoje ele recebe eventos reais do GitHub, reconhece os comandos, ignora os repetidos e responde. Os planos e as correções vêm em seguida, e vão funcionar assim.',
    you: 'Você',
    comment: 'Comente no pull request',
    send: 'Comentar',
    trick: 'Tentar enganar',
    seen: 'o auto-fix viu seu comentário',
    review: 'startReview está sem documentação. Explique o que ela faz e o que ela não espera.',
    replies: {
      plan: '1 de 2 sugestões tem um plano.',
      applied: 'Apliquei o {plan} em um commit. Os testes rodam de novo, como em qualquer mudança.',
      refused: 'Recusado. O plano muda {file}, um arquivo de que o comentário não fala.',
      planFirst: 'Ainda não há um plano. Comente /autofix plan primeiro.',
      unknownPlan: 'Não conheço esse plano. O deste pull request é {plan}.',
      already: 'Já foi feito. Não há mais nada para corrigir aqui.',
      help: 'Eu entendo /autofix plan e /autofix fix {plan}.',
    },
    plan: {
      does: 'Dizer que ela só pede o review e não espera a resposta.',
      left: 'Fica com você:',
      reason: 'package.json, porque a correção muda dependências.',
    },
    restart: 'Recomeçar',
  },
  merge: {
    title: 'O último clique é de uma pessoa',
    text: 'As ferramentas escrevem, testam e revisam comigo. Quem faz o merge leu e responde por ele.',
    hold: 'Segure para fazer o merge',
    action: 'Fazer o merge',
    done: 'Está na main.',
    proof: 'Este site foi feito assim, com agentes',
  },
};
